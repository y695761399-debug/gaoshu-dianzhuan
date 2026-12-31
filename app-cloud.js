/* ============================================================
 * 学生端云同步 / 云端投稿（电专专用，Cloudflare Pages Functions + D1）
 * - 依赖：storage.js、app.js、app-upload.js、app-submit.js、app-main.js
 * - 离线优先：所有读写仍走本机 STORAGE；登录后自动同步云端；
 *   个人数据合并规则：错题/收藏按 ID 去重、笔记按 updated 取新、
 *   进度按 lastReviewAt 取新、上传题按 id 取 updatedAt 新；
 *   本地删除某个条目（replace）时以本机为准覆盖云端。
 * - 页面可设 window.GAOSHU_CLOUD_API = 'https://xxx' 覆盖默认接口地址
 * ============================================================ */
(function () {
  'use strict';
  if (window.GAOSHU_CLOUD) return;

  var API_BASE = String(window.GAOSHU_CLOUD_API || 'https://gaoshu-api.pages.dev').replace(/\/+$/, '');
  var TOKEN_KEY = 'gaoshu_cloud_token_v1';
  var USER_KEY = 'gaoshu_cloud_user_v1';
  var META_KEY = 'gaoshu_cloud_meta_v1';
  var SUBMIT_KEY = 'gaoshu_cloud_submitted_v1';
  var CHUNK_CHARS = 900000;

  var SPECS = [
    { id: 'notes', label: '我的笔记', keys: ['notes'] },
    { id: 'progress', label: '学习进度与掌握度', keys: ['progress'] },
    { id: 'favorites', label: '我的收藏', keys: ['favorites'] },
    { id: 'wrong', label: '错题集', keys: ['wrongSet'] },
    { id: 'exams', label: '模拟考试', keys: ['examHistory', 'activeExam'] },
    { id: 'resume', label: '上次学习位置', keys: ['lastView', 'readPositions', 'practiceSession'] },
    { id: 'uploads', label: '我的错题（含图片）', keys: ['uploads'], idb: true },
    { id: 'notebook', label: '电子错题本', keys: ['notebook'] },
    { id: 'paper', label: '纸质笔记', keys: ['paperNotes'], idb: true },
    { id: 'game', label: '能量与徽章', keys: ['game'] },
    { id: 'emath', label: '电工里的数学已学', keys: ['emath'] }
  ];
  var SPEC_BY_ID = {};
  SPECS.forEach(function (s) { SPEC_BY_ID[s.id] = s; });
  // STORAGE.get/set/remove 的本地名 → 云端分区
  var LOCAL_TO_SECTION = {
    notes: 'notes', progress: 'progress', favorites: 'favorites', wrong: 'wrong',
    examHistory: 'exams', activeExam: 'exams',
    lastView: 'resume', readPositions: 'resume', practiceSession: 'resume',
    notebook: 'notebook', game: 'game', emath: 'emath', uploads: 'uploads', paper: 'paper'
  };
  var KEY_TO_LOCAL = { wrongSet: 'wrong' };

  function keyToLocal(k) { return KEY_TO_LOCAL[k] || k; }
  function defaultForKey(k) {
    if (k === 'notes' || k === 'progress' || k === 'readPositions' || k === 'game') return {};
    if (k === 'favorites' || k === 'wrongSet' || k === 'examHistory' || k === 'notebook' || k === 'emath' || k === 'uploads' || k === 'paperNotes') return [];
    return null;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function fmtTime(v) {
    var d = v instanceof Date ? v : new Date(v);
    if (isNaN(d.getTime())) return '';
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  /* ------------------------------ 状态 ------------------------------ */

  function readCloudMeta() {
    var empty = { dirty: {}, lastSyncAt: 0 };
    try {
      var raw = localStorage.getItem(META_KEY);
      var o = raw ? JSON.parse(raw) : null;
      if (!o || typeof o !== 'object' || Array.isArray(o)) return empty;
      return {
        dirty: (o.dirty && typeof o.dirty === 'object' && !Array.isArray(o.dirty)) ? o.dirty : {},
        lastSyncAt: Number(o.lastSyncAt) || 0
      };
    } catch (e) { return empty; }
  }
  function writeCloudMeta() {
    try {
      localStorage.setItem(META_KEY, JSON.stringify({ dirty: cloudState.dirty, lastSyncAt: cloudState.lastSyncAt }));
    } catch (e) {}
  }
  function readSubmitted() {
    try {
      var o = JSON.parse(localStorage.getItem(SUBMIT_KEY) || '{}');
      return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
    } catch (e) { return {}; }
  }
  function rememberSubmitted(localId, cloudId, kind) {
    if (!localId) return;
    var map = readSubmitted();
    map[String(localId) + '|' + (kind || 'new')] = { cloudId: cloudId || '', at: Date.now() };
    try { localStorage.setItem(SUBMIT_KEY, JSON.stringify(map)); } catch (e) {}
  }

  var initMeta = readCloudMeta();
  var cloudState = {
    token: '',
    user: null,
    status: 'logged-out', // logged-out | idle | syncing | synced | error
    lastSyncAt: initMeta.lastSyncAt,
    lastError: '',
    booted: false,
    syncing: false,
    needSync: false,
    syncPromise: null,
    applying: false,
    changedPending: false,
    timer: null,
    dirty: initMeta.dirty,
    modalOpen: false,
    modalView: 'login',
    modalError: '',
    modalBusy: false,
    submissions: null,
    submissionsError: '',
    submissionsLoading: false
  };

  function markDirty(sectionId, mode) {
    if (!SPEC_BY_ID[sectionId]) return;
    if (cloudState.dirty[sectionId] !== 'replace') cloudState.dirty[sectionId] = mode || 'merge';
    writeCloudMeta();
    if (cloudState.token && !cloudState.applying) scheduleSync(2200);
  }
  function clearDirty(sectionId) {
    if (sectionId) delete cloudState.dirty[sectionId];
    writeCloudMeta();
  }

  /* ------------------------------ 网络 ------------------------------ */

  function api(path, opts) {
    opts = opts || {};
    var headers = { 'Content-Type': 'application/json' };
    if (cloudState.token) headers['Authorization'] = 'Bearer ' + cloudState.token;
    var init = { method: opts.method || 'GET', headers: headers };
    if (opts.body !== undefined) init.body = JSON.stringify(opts.body);
    return fetch(API_BASE + path, init).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
        if (!res.ok || !data || data.ok === false) {
          var err = new Error((data && data.error) || ('请求失败（' + res.status + '）'));
          err.status = res.status;
          err.code = data && data.code;
          err.data = data;
          throw err;
        }
        return data;
      });
    }, function () {
      var err = new Error('网络连接失败，请检查网络后重试');
      err.status = 0;
      throw err;
    });
  }

  /* ------------------------------ 会话 ------------------------------ */

  function setSession(token, profile) {
    cloudState.token = token || '';
    cloudState.user = profile || null;
    try {
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(profile || {}));
      } else {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      }
    } catch (e) {}
  }

  function afterLogin(token, profile) {
    setSession(token, profile);
    cloudState.modalBusy = false;
    cloudState.modalError = '';
    cloudState.status = 'idle';
    cloudState.lastError = '';
    updateHeaderButton();
    if (cloudState.modalOpen) renderModal();
    refreshPublic();
    syncNow();
    cloudToast('登录成功：' + ((profile && profile.name) ? profile.name : '同学') + '，正在同步云端数据…');
  }

  function doLogin(studentId, password) {
    if (cloudState.modalBusy) return;
    cloudState.modalBusy = true;
    cloudState.modalError = '';
    renderModal();
    api('/api/auth/login', { method: 'POST', body: { studentId: studentId, password: password } })
      .then(function (r) { afterLogin(r.token, r.profile); })
      .catch(function (e) {
        cloudState.modalBusy = false;
        cloudState.modalError = (e && e.message) || '登录失败';
        renderModal();
      });
  }
  function doRegister(data) {
    if (cloudState.modalBusy) return;
    cloudState.modalBusy = true;
    cloudState.modalError = '';
    renderModal();
    api('/api/auth/register', { method: 'POST', body: data })
      .then(function (r) { afterLogin(r.token, r.profile); })
      .catch(function (e) {
        cloudState.modalBusy = false;
        cloudState.modalError = (e && e.message) || '注册失败';
        renderModal();
      });
  }
  function doResetPassword(studentId, phoneTail, newPassword) {
    if (cloudState.modalBusy) return;
    cloudState.modalBusy = true;
    cloudState.modalError = '';
    renderModal();
    api('/api/auth/reset-password', { method: 'POST', body: { studentId: studentId, phoneTail: phoneTail, newPassword: newPassword } })
      .then(function () {
        cloudState.modalBusy = false;
        cloudState.modalView = 'login';
        cloudState.modalError = '';
        renderModal();
        cloudToast('密码已重置，请用新密码登录');
      })
      .catch(function (e) {
        cloudState.modalBusy = false;
        cloudState.modalError = (e && e.message) || '重置失败';
        renderModal();
      });
  }
  function doLogout() {
    var tk = cloudState.token;
    setSession('', null);
    cloudState.status = 'logged-out';
    cloudState.lastError = '';
    cloudState.submissions = null;
    cloudState.modalOpen = false;
    updateHeaderButton();
    if (cloudState.modalOpen) renderModal();
    if (tk) {
      try {
        fetch(API_BASE + '/api/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tk }
        }).catch(function () {});
      } catch (e) {}
    }
    closeModal();
    cloudToast('已退出登录（本机数据保留）');
  }

  /* ------------------------------ 本地读写与合并 ------------------------------ */

  function isEmptyValue(v) {
    if (v === undefined || v === null) return true;
    if (Array.isArray(v)) return v.length === 0;
    if (typeof v === 'object') return Object.keys(v).length === 0;
    if (typeof v === 'string') return v.length === 0;
    return false;
  }
  function isPayloadEmpty(sectionId, payload) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return true;
    var spec = SPEC_BY_ID[sectionId];
    if (!spec) return true;
    for (var i = 0; i < spec.keys.length; i++) {
      if (!isEmptyValue(payload[spec.keys[i]])) return false;
    }
    return true;
  }

  function readLocalSection(sectionId) {
    var spec = SPEC_BY_ID[sectionId];
    if (!spec || !window.GAOSHU_STORAGE) return Promise.resolve(null);
    if (sectionId === 'uploads') {
      return STORAGE.uploads.getAll().catch(function () { return []; }).then(function (list) {
        return { uploads: Array.isArray(list) ? list : [] };
      });
    }
    if (sectionId === 'paper') {
      return STORAGE.paperNotes.getAll().catch(function () { return []; }).then(function (list) {
        return { paperNotes: Array.isArray(list) ? list : [] };
      });
    }
    var out = {};
    spec.keys.forEach(function (k) {
      out[k] = STORAGE.get(keyToLocal(k), defaultForKey(k));
    });
    return Promise.resolve(out);
  }

  function syncIdbSection(sectionId, items) {
    var store = sectionId === 'uploads' ? STORAGE.uploads : STORAGE.paperNotes;
    if (!store) return Promise.resolve(false);
    var want = {};
    items.forEach(function (it) { if (it && it.id) want[it.id] = true; });
    return store.getAll().catch(function () { return []; }).then(function (list) {
      var removes = (list || []).filter(function (it) { return it && it.id && !want[it.id]; }).map(function (it) { return store.remove(it.id); });
      return Promise.all(removes).then(function () {
        if (!items.length) return 0;
        return store.putMany(items);
      }).then(function () { return true; });
    });
  }

  function applySectionPayload(sectionId, payload) {
    if (!payload || typeof payload !== 'object') return Promise.resolve(false);
    var spec = SPEC_BY_ID[sectionId];
    if (!spec) return Promise.resolve(false);
    if (sectionId === 'uploads' || sectionId === 'paper') {
      cloudState.applying = true;
      return syncIdbSection(sectionId, sectionId === 'uploads'
        ? (Array.isArray(payload.uploads) ? payload.uploads : [])
        : (Array.isArray(payload.paperNotes) ? payload.paperNotes : [])
      ).then(function (ok) { cloudState.applying = false; return ok; }, function () { cloudState.applying = false; return false; });
    }
    cloudState.applying = true;
    try {
      spec.keys.forEach(function (k) {
        if (!(k in payload)) return;
        STORAGE.set(keyToLocal(k), payload[k]);
      });
    } catch (e) {}
    cloudState.applying = false;
    return Promise.resolve(true);
  }

  function mergeNotes(a, b) {
    var out = {};
    [a, b].forEach(function (src) {
      if (!src || typeof src !== 'object' || Array.isArray(src)) return;
      Object.keys(src).forEach(function (key) {
        var it = src[key];
        if (!it || typeof it !== 'object') return;
        var old = out[key];
        if (!old || (Number(it.updated) || 0) >= (Number(old.updated) || 0)) out[key] = it;
      });
    });
    return out;
  }
  function mergeProgress(a, b) {
    var out = {};
    [a, b].forEach(function (src) {
      if (!src || typeof src !== 'object' || Array.isArray(src)) return;
      Object.keys(src).forEach(function (id) {
        var it = src[id];
        if (!it || typeof it !== 'object') return;
        var old = out[id];
        if (!old || (Number(it.lastReviewAt) || 0) >= (Number(old.lastReviewAt) || 0)) out[id] = it;
      });
    });
    return out;
  }
  function unionStrings(a, b) {
    var seen = {};
    var out = [];
    [a, b].forEach(function (src) {
      if (!Array.isArray(src)) return;
      src.forEach(function (x) {
        if (typeof x === 'string' && x && !seen[x]) { seen[x] = true; out.push(x); }
      });
    });
    return out;
  }
  function mergeExamHistory(a, b) {
    var byId = {};
    [a, b].forEach(function (src) {
      if (!Array.isArray(src)) return;
      src.forEach(function (row) {
        if (!row || typeof row !== 'object' || !row.id) return;
        byId[row.id] = row;
      });
    });
    return Object.keys(byId).map(function (k) { return byId[k]; })
      .sort(function (x, y) { return (Number(y.submittedAt) || 0) - (Number(x.submittedAt) || 0); })
      .slice(0, 50);
  }
  function mergeActiveExam(a, b) {
    var best = null;
    [a, b].forEach(function (ex) {
      if (!ex || typeof ex !== 'object' || ex.status !== 'running') return;
      if (!best || (Number(ex.updatedAt) || 0) > (Number(best.updatedAt) || 0)) best = ex;
    });
    return best;
  }
  function mergeLastView(a, b) {
    if (!a || typeof a !== 'object') return b || null;
    if (!b || typeof b !== 'object') return a;
    return (Number(b.ts) || 0) >= (Number(a.ts) || 0) ? b : a;
  }
  function mergeReadPositions(a, b) {
    var out = {};
    [a, b].forEach(function (src) {
      if (!src || typeof src !== 'object' || Array.isArray(src)) return;
      Object.keys(src).forEach(function (k) {
        var it = src[k];
        var old = out[k];
        if (!old) { out[k] = it; return; }
        var nt = typeof it === 'object' && it ? (Number(it.ts) || 0) : Number(it) || 0;
        var ot = typeof old === 'object' && old ? (Number(old.ts) || 0) : Number(old) || 0;
        if (nt >= ot) out[k] = it;
      });
    });
    return out;
  }
  function mergePracticeSession(a, b) {
    var list = [a, b].filter(function (s) {
      return s && typeof s === 'object' && Array.isArray(s.queueIds);
    });
    if (!list.length) return null;
    list.sort(function (x, y) { return (Number(y.updatedAt) || 0) - (Number(x.updatedAt) || 0); });
    return list[0];
  }
  function mergeByIdArray(a, b, idKey) {
    var out = [];
    var idx = {};
    function idOf(it) { return idKey ? it[idKey] : it.id; }
    [a, b].forEach(function (src) {
      if (!Array.isArray(src)) return;
      src.forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        var id = idOf(it);
        if (!id) return;
        if (!(id in idx)) { idx[id] = out.length; out.push(it); }
        else {
          var cur = out[idx[id]];
          if ((Number(it.updatedAt) || 0) >= (Number(cur.updatedAt) || 0)) out[idx[id]] = it;
        }
      });
    });
    return out;
  }
  function mergeGame(a, b) {
    var aOk = a && typeof a === 'object' && !Array.isArray(a);
    var bOk = b && typeof b === 'object' && !Array.isArray(b);
    if (!aOk) return bOk ? b : (a || {});
    if (!bOk) return a;
    return (Number(b.updatedAt) || 0) >= (Number(a.updatedAt) || 0) ? b : a;
  }
  function mergeSectionPayload(sectionId, localPayload, remotePayload) {
    var spec = SPEC_BY_ID[sectionId];
    var out = {};
    if (!spec) return out;
    var l = localPayload || {};
    var p = remotePayload || {};
    spec.keys.forEach(function (k) {
      if (sectionId === 'uploads') { out.uploads = mergeByIdArray(l.uploads, p.uploads, 'id'); return; }
      if (sectionId === 'paper') { out.paperNotes = mergeByIdArray(l.paperNotes, p.paperNotes, 'id'); return; }
      var lv = l[k], pv = p[k];
      switch (k) {
        case 'notes': out[k] = mergeNotes(lv, pv); break;
        case 'progress': out[k] = mergeProgress(lv, pv); break;
        case 'favorites': out[k] = unionStrings(lv, pv); break;
        case 'wrongSet': out[k] = unionStrings(lv, pv); break;
        case 'examHistory': out[k] = mergeExamHistory(lv, pv); break;
        case 'activeExam': out[k] = mergeActiveExam(lv, pv); break;
        case 'lastView': out[k] = mergeLastView(lv, pv); break;
        case 'readPositions': out[k] = mergeReadPositions(lv, pv); break;
        case 'practiceSession': out[k] = mergePracticeSession(lv, pv); break;
        case 'notebook': out[k] = mergeByIdArray(lv, pv, 'qid'); break;
        case 'game': out[k] = mergeGame(lv, pv); break;
        case 'emath': out[k] = unionStrings(lv, pv); break;
        default: out[k] = (lv !== undefined && lv !== null) ? lv : pv;
      }
    });
    return out;
  }

  /* ------------------------------ 云端分块读写 ------------------------------ */

  function readRemoteSection(sections, sectionId) {
    var chunkRows = Object.keys(sections).filter(function (k) { return k.indexOf(sectionId + '__') === 0; })
      .map(function (k) { return { key: k, n: Number(k.slice(sectionId.length + 2)), row: sections[k] }; })
      .filter(function (x) { return isFinite(x.n); })
      .sort(function (a, b) { return a.n - b.n; });
    if (chunkRows.length) {
      var str = '';
      var any = false;
      chunkRows.forEach(function (x) {
        var d = x.row && x.row.data;
        if (typeof d === 'string' && d.length) { str += d; any = true; }
      });
      if (any) {
        try {
          var parsed = JSON.parse(str);
          return { data: parsed, version: (chunkRows[0].row && chunkRows[0].row.version) || 0, chunked: true };
        } catch (e) {}
      }
    }
    var row = sections[sectionId];
    if (!row) return null;
    return { data: row.data, version: row.version || 0 };
  }

  function clearChunkRows(sectionId, sections, keepCount) {
    var keys = Object.keys(sections).filter(function (k) {
      if (k.indexOf(sectionId + '__') !== 0) return false;
      var n = Number(k.slice(sectionId.length + 2));
      if (!isFinite(n)) return false;
      return keepCount === undefined ? true : n >= keepCount;
    });
    if (!keys.length) return Promise.resolve(true);
    var chain = Promise.resolve();
    keys.forEach(function (key) {
      chain = chain.then(function () {
        if (sections[key] && sections[key].data === '') return null;
        var baseVer = sections[key] && sections[key].version ? sections[key].version : null;
        return api('/api/sync', { method: 'PUT', body: { section: key, data: '', baseVersion: baseVer } }).then(function (r) {
          sections[key] = { data: '', version: r.version, updatedAt: r.updatedAt };
        });
      });
    });
    return chain.then(function () { return true; });
  }

  function pushSection(sectionId, payload, sections) {
    var dataStr = JSON.stringify(payload);
    if (dataStr.length <= CHUNK_CHARS) {
      var row = sections[sectionId];
      var baseVersion = row && row.version ? row.version : null;
      return api('/api/sync', { method: 'PUT', body: { section: sectionId, data: payload, baseVersion: baseVersion } })
        .then(function (r) {
          sections[sectionId] = { data: payload, version: r.version, updatedAt: r.updatedAt };
          return clearChunkRows(sectionId, sections);
        });
    }
    var chunks = [];
    for (var i = 0; i < dataStr.length; i += CHUNK_CHARS) chunks.push(dataStr.slice(i, i + CHUNK_CHARS));
    var chain = Promise.resolve();
    chunks.forEach(function (chunk, idx) {
      chain = chain.then(function () {
        var key = sectionId + '__' + idx;
        var baseVer = sections[key] && sections[key].version ? sections[key].version : null;
        return api('/api/sync', { method: 'PUT', body: { section: key, data: chunk, baseVersion: baseVer } }).then(function (r) {
          sections[key] = { data: chunk, version: r.version, updatedAt: r.updatedAt };
        });
      });
    });
    return chain.then(function () { return clearChunkRows(sectionId, sections, chunks.length); });
  }

  function syncOneSection(sectionId, sections, dirty) {
    return readLocalSection(sectionId).then(function (localPayload) {
      if (!localPayload) return false;
      localPayload = localPayload || {};
      var remote = readRemoteSection(sections, sectionId);
      var mark = dirty[sectionId];
      var localEmpty = isPayloadEmpty(sectionId, localPayload);
      var localStr = JSON.stringify(localPayload);

      if (!remote || remote.data === null || remote.data === undefined) {
        if (mark === 'replace' || !localEmpty) {
          return pushSection(sectionId, localPayload, sections).then(function (ok) {
            if (ok) clearDirty(sectionId);
            return false;
          });
        }
        if (mark) clearDirty(sectionId);
        return false;
      }
      var remoteData = remote.data;
      var remoteStr = JSON.stringify(remoteData);
      if (mark === 'replace') {
        if (localStr === remoteStr) { clearDirty(sectionId); return false; }
        return pushSection(sectionId, localPayload, sections).then(function (ok) {
          if (ok) clearDirty(sectionId);
          return false;
        });
      }
      var merged = mergeSectionPayload(sectionId, localPayload, remoteData);
      var mergedStr = JSON.stringify(merged);
      if (mergedStr !== remoteStr) {
        return pushSection(sectionId, merged, sections).then(function (ok) {
          if (ok) {
            clearDirty(sectionId);
            if (localStr !== mergedStr) {
              return applySectionPayload(sectionId, merged).then(function () { return true; });
            }
          }
          return false;
        });
      }
      if (localStr !== mergedStr) {
        return applySectionPayload(sectionId, merged).then(function () { return true; });
      }
      if (mark) clearDirty(sectionId);
      return false;
    });
  }

  function syncCycle(attempt) {
    return api('/api/sync').then(function (res) {
      var sections = (res && res.sections) || {};
      var chain = Promise.resolve();
      SPECS.forEach(function (spec) {
        chain = chain.then(function () {
          if (!cloudState.token) throw new Error('未登录');
          return syncOneSection(spec.id, sections, cloudState.dirty).then(function (didChange) {
            if (didChange) cloudState.changedPending = true;
          });
        });
      });
      return chain;
    }).catch(function (e) {
      if (e && e.code === 'conflict' && attempt < 4) return syncCycle(attempt + 1);
      throw e;
    });
  }

  function scheduleSync(ms) {
    if (!cloudState.token) return;
    clearTimeout(cloudState.timer);
    cloudState.timer = setTimeout(function () {
      cloudState.timer = null;
      syncNow();
    }, ms || 800);
  }

  function syncNow() {
    if (!cloudState.token) return Promise.resolve(false);
    if (cloudState.syncing) {
      cloudState.needSync = true;
      return cloudState.syncPromise || Promise.resolve(false);
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      cloudState.status = 'error';
      cloudState.lastError = '当前处于离线状态，联网后会自动同步';
      updateHeaderButton();
      if (cloudState.modalOpen) renderModal();
      return Promise.resolve(false);
    }
    cloudState.syncing = true;
    cloudState.needSync = false;
    cloudState.changedPending = false;
    cloudState.status = 'syncing';
    cloudState.lastError = '';
    updateHeaderButton();
    if (cloudState.modalOpen) renderModal();
    cloudState.syncPromise = syncCycle(0).then(function () {
      cloudState.syncing = false;
      cloudState.status = 'synced';
      cloudState.lastSyncAt = Date.now();
      writeCloudMeta();
      updateHeaderButton();
      if (cloudState.modalOpen) renderModal();
      if (cloudState.changedPending) {
        cloudState.changedPending = false;
        reloadMemory();
      }
      if (cloudState.needSync) scheduleSync(150);
      return true;
    }).catch(function (e) {
      cloudState.syncing = false;
      if (e && e.status === 401) {
        setSession('', null);
        cloudState.status = 'logged-out';
        cloudState.lastError = '登录已过期，请重新登录';
        updateHeaderButton();
        if (cloudState.modalOpen) renderModal();
        cloudToast('登录已过期，请重新登录', true);
      } else {
        cloudState.status = 'error';
        cloudState.lastError = (e && e.message) || '同步失败，请稍后再试';
        updateHeaderButton();
        if (cloudState.modalOpen) renderModal();
        scheduleSync(2500);
      }
      return false;
    });
    return cloudState.syncPromise;
  }

  function reloadMemory() {
    try {
      if (typeof loadUserNotes === 'function') loadUserNotes();
      if (typeof loadProgress === 'function') loadProgress();
      if (typeof loadFavSet === 'function') loadFavSet();
      if (typeof loadWrongSet === 'function') loadWrongSet();
      if (typeof loadExamHistory === 'function') loadExamHistory();
      if (typeof loadActiveExam === 'function') loadActiveExam();
      if (typeof loadLastView === 'function') loadLastView();
      if (typeof loadReadPositions === 'function') loadReadPositions();
      if (typeof loadPracticeSession === 'function') loadPracticeSession();
      if (typeof loadNotebookData === 'function') loadNotebookData();
      if (typeof loadGameState === 'function') loadGameState();
      if (typeof reloadPlusState === 'function') reloadPlusState();
    } catch (e) {}
    try {
      uploadsLoaded = false;
      uploadsLoadPromise = null;
      if (typeof ensureUploadsLoaded === 'function') ensureUploadsLoaded();
    } catch (e) {}
    try {
      var inForm = (typeof uploadFormActive !== 'undefined') && uploadFormActive;
      if (!inForm && typeof renderKeepingScroll === 'function') renderKeepingScroll();
    } catch (e) {}
  }

  /* ------------------------------ 本机写入监听（标记待同步分区） ------------------------------ */

  function arrayHasRemoved(oldArr, newArr) {
    if (!Array.isArray(oldArr) || !Array.isArray(newArr)) return false;
    var set = {};
    newArr.forEach(function (x) { set[x] = true; });
    for (var i = 0; i < oldArr.length; i++) if (!set[oldArr[i]]) return true;
    return false;
  }
  function objectHasRemovedKeys(oldObj, newObj) {
    if (!oldObj || typeof oldObj !== 'object' || Array.isArray(oldObj)) return false;
    if (!newObj || typeof newObj !== 'object' || Array.isArray(newObj)) return true;
    var keys = Object.keys(oldObj);
    for (var i = 0; i < keys.length; i++) if (!(keys[i] in newObj)) return true;
    return false;
  }
  function markDirtyByLocalName(name, value, op, oldValue) {
    var sectionId = LOCAL_TO_SECTION[name];
    if (!sectionId) return;
    var mode = 'merge';
    if (op !== 'set') mode = 'replace';
    else if (Array.isArray(value) || Array.isArray(oldValue)) {
      if (arrayHasRemoved(oldValue, value)) mode = 'replace';
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      if (objectHasRemovedKeys(oldValue, value)) mode = 'replace';
    }
    markDirty(sectionId, mode);
  }

  function patchStorage() {
    if (!window.GAOSHU_STORAGE) return;
    var S = STORAGE;
    var origSet = S.set, origGet = S.get, origRemove = S.remove;
    S.set = function (name, value) {
      var old = undefined;
      try { old = origGet.call(S, name, undefined); } catch (e) {}
      var ok = origSet.call(S, name, value);
      if (ok && !cloudState.applying) markDirtyByLocalName(name, value, 'set', old);
      return ok;
    };
    S.remove = function (name) {
      var ok = origRemove.call(S, name);
      if (ok && !cloudState.applying) markDirtyByLocalName(name, null, 'remove', null);
      return ok;
    };
    function patchIdb(store, sectionId) {
      if (!store) return;
      var origPutMany = store.putMany, origRemoveId = store.remove, origClear = store.clear;
      store.putMany = function (list) {
        return origPutMany.call(store, list).then(function (n) {
          if (!cloudState.applying) markDirty(sectionId, 'merge');
          return n;
        });
      };
      store.remove = function (id) {
        return origRemoveId.call(store, id).then(function (ok) {
          if (!cloudState.applying) markDirty(sectionId, 'replace');
          return ok;
        });
      };
      store.clear = function () {
        return origClear.call(store).then(function (ok) {
          if (!cloudState.applying) markDirty(sectionId, 'replace');
          return ok;
        });
      };
    }
    patchIdb(S.uploads, 'uploads');
    patchIdb(S.paperNotes, 'paper');
  }

  /* ------------------------------ 云端投稿（新题/错题） ------------------------------ */

  function mimeOfDataUrl(u) {
    var m = /^data:([^;,]+);base64,/i.exec(String(u || ''));
    return m ? m[1] : 'image/jpeg';
  }
  function collectUploadImages(item) {
    var out = [];
    (Array.isArray(item.questionImages) ? item.questionImages : []).forEach(function (im) {
      if (im && typeof im.dataUrl === 'string' && /^data:image\//i.test(im.dataUrl)) out.push({ data: im.dataUrl, mime: mimeOfDataUrl(im.dataUrl) });
    });
    (Array.isArray(item.answerImages) ? item.answerImages : []).forEach(function (im) {
      if (im && typeof im.dataUrl === 'string' && /^data:image\//i.test(im.dataUrl)) out.push({ data: im.dataUrl, mime: mimeOfDataUrl(im.dataUrl) });
    });
    return out.slice(0, 6);
  }
  function buildSubmitPayload(kind, item) {
    var profile = cloudState.user || {};
    var qImgs = Array.isArray(item.questionImages) ? item.questionImages.filter(function (im) { return im && typeof im.dataUrl === 'string'; }).length : 0;
    var aImgs = Array.isArray(item.answerImages) ? item.answerImages.filter(function (im) { return im && typeof im.dataUrl === 'string'; }).length : 0;
    return {
      kind: kind === 'wrong' ? 'wrong' : 'new',
      title: String(item.title || '').slice(0, 200),
      chapter: String(item.chapter || ''),
      kpId: item.kpId || '',
      kpTitle: item.kpTitle || '',
      tags: Array.isArray(item.tags) ? item.tags.slice(0, 12).map(function (t) { return String(t).slice(0, 24); }) : [],
      thought: String(item.thought || '').slice(0, 20000),
      content: String(item.content || '').slice(0, 20000),
      answer: String(item.answer || item.answerText || '').slice(0, 20000),
      analysis: String(item.analysis || '').slice(0, 20000),
      wrongNote: String(item.wrongNote || '').slice(0, 20000),
      sourceQuestionId: item.sourceQuestionId || '',
      localId: item.id || '',
      studentId: profile.studentId || '',
      name: profile.name || '',
      className: profile.className || '',
      qImgCount: qImgs,
      aImgCount: aImgs,
      createdAt: Number(item.createdAt) || Date.now(),
      updatedAt: Number(item.updatedAt) || Date.now()
    };
  }
  function submitUpload(kind, item) {
    if (!cloudState.token || !cloudState.user) return Promise.reject(new Error('请先登录后再云端投稿'));
    if (!item) return Promise.reject(new Error('没有可提交的题目'));
    var images = collectUploadImages(item);
    var payload = buildSubmitPayload(kind, item);
    return api('/api/uploads', { method: 'POST', body: { kind: payload.kind, payload: payload, images: images } }).then(function (r) {
      rememberSubmitted(item.id, r.id, payload.kind);
      loadSubmissions();
      return r;
    });
  }
  function submitUploadAuto(kind, item) {
    if (!cloudState.token || !cloudState.user || !item) return Promise.resolve(false);
    var key = String(item.id || '') + '|' + (kind === 'wrong' ? 'wrong' : 'new');
    var map = readSubmitted();
    if (map[key]) return Promise.resolve(false);
    return submitUpload(kind === 'wrong' ? 'wrong' : 'new', item).then(function () {
      cloudToast('已自动提交到云端审核，老师审核通过后进入公共题库');
      return true;
    }).catch(function (e) {
      cloudToast('云端投稿失败：' + ((e && e.message) || '请稍后再试'), true);
      return false;
    });
  }
  function submitUploads(items, kind, notify) {
    if (!Array.isArray(items) || !items.length) return Promise.resolve({ total: 0, ok: 0, failed: 0 });
    if (!cloudState.token || !cloudState.user) {
      if (notify) notify('请先登录后再云端投稿', true);
      openModal('login');
      return Promise.resolve({ total: items.length, ok: 0, failed: items.length });
    }
    var total = items.length, ok = 0, failed = 0;
    if (notify) notify('正在提交 ' + total + ' 道题到云端审核…', false);
    var chain = Promise.resolve();
    items.forEach(function (item) {
      chain = chain.then(function () {
        return submitUpload(kind === 'wrong' ? 'wrong' : 'new', item).then(function () { ok += 1; }, function (e) {
          failed += 1;
          if (notify) notify('提交失败：' + ((e && e.message) || '未知错误'), true);
        });
      });
    });
    return chain.then(function () {
      if (notify) notify('云端投稿完成：成功 ' + ok + ' 道' + (failed ? '，失败 ' + failed + ' 道' : ''), failed > 0);
      return { total: total, ok: ok, failed: failed };
    });
  }
  function loadSubmissions() {
    if (!cloudState.token) return Promise.resolve([]);
    cloudState.submissionsLoading = true;
    cloudState.submissionsError = '';
    if (cloudState.modalOpen) renderModal();
    return api('/api/uploads/mine').then(function (r) {
      cloudState.submissionsLoading = false;
      cloudState.submissions = Array.isArray(r.uploads) ? r.uploads : [];
      if (cloudState.modalOpen) renderModal();
      return cloudState.submissions;
    }).catch(function (e) {
      cloudState.submissionsLoading = false;
      cloudState.submissionsError = (e && e.message) || '读取投稿记录失败';
      if (cloudState.modalOpen) renderModal();
      return [];
    });
  }

  /* ------------------------------ 公共题库（审核通过） ------------------------------ */

  var publicLoading = false;
  function cloudImageUrl(id) { return API_BASE + '/api/public/image/' + encodeURIComponent(id); }
  function mergeCloudPublic(list) {
    if (!Array.isArray(list) || typeof questions === 'undefined' || typeof qById === 'undefined' || typeof publicSubmissionToQuestion !== 'function') return false;
    var addedList = [];
    list.forEach(function (row, i) {
      if (!row || typeof row !== 'object') return;
      var payload = (row.payload && typeof row.payload === 'object') ? row.payload : {};
      var imageIds = Array.isArray(row.imageIds) ? row.imageIds : [];
      var qCount = Number(payload.qImgCount);
      if (!isFinite(qCount) || qCount < 0) qCount = imageIds.length;
      qCount = Math.min(qCount, imageIds.length);
      var qImgs = imageIds.slice(0, qCount).map(function (id) { return { dataUrl: cloudImageUrl(id), name: '云端投稿图片' }; });
      var aImgs = imageIds.slice(qCount).map(function (id) { return { dataUrl: cloudImageUrl(id), name: '云端投稿图片' }; });
      var raw = {};
      Object.keys(payload).forEach(function (k) { raw[k] = payload[k]; });
      raw.id = row.id || payload.id || ('cloud' + i);
      raw.questionImages = qImgs;
      raw.answerImages = aImgs;
      raw.contributor = payload.name || '';
      var q = publicSubmissionToQuestion(raw, i);
      if (!q) return;
      if (qById[q.id]) return;
      q.cloudPublicId = row.id || '';
      questions.push(q);
      qById[q.id] = q;
      qIndex[q.id] = questions.length - 1;
      addedList.push(q);
    });
    if (!addedList.length) return false;
    try {
      if (typeof DATA !== 'undefined' && DATA && DATA.stats) {
        DATA.stats.types = DATA.stats.types || [];
        var te = DATA.stats.types.find(function (t) { return t.name === '投稿题'; });
        if (!te) { te = { name: '投稿题', count: 0 }; DATA.stats.types.push(te); }
        te.count += addedList.length;
        addedList.forEach(function (q) {
          if (typeof noteById !== 'undefined') q.kps = (q.kps || []).filter(function (id) { return !!noteById[id]; });
          var ch = (DATA.stats.chapters || []).find(function (c) { return c.name === q.chapter; });
          if (ch) ch.count += 1;
        });
        DATA.stats.questions = (Number(DATA.stats.questions) || 0) + addedList.length;
        DATA.questions = questions;
      }
    } catch (e) {}
    try {
      var inForm = (typeof uploadFormActive !== 'undefined') && uploadFormActive;
      if (!inForm && typeof renderKeepingScroll === 'function') renderKeepingScroll();
    } catch (e) {}
    return true;
  }
  function refreshPublic() {
    if (publicLoading) return Promise.resolve(false);
    publicLoading = true;
    return api('/api/public/questions').then(function (r) {
      publicLoading = false;
      return mergeCloudPublic((r && r.questions) || []);
    }).catch(function () {
      publicLoading = false;
      return false;
    });
  }

  /* ------------------------------ 界面 ------------------------------ */

  function injectStyles() {
    if (document.getElementById('cloud-style')) return;
    var css = '' +
      '.cloud-toggle{appearance:none;display:inline-flex;align-items:center;gap:4px;border:1px solid var(--line,#ddd4c4);background:rgba(255,255,255,.65);color:var(--ink-soft,#3c4f4f);border-radius:999px;padding:.38rem .62rem;font:inherit;font-size:13px;cursor:pointer;line-height:1.2;white-space:nowrap}' +
      '.cloud-toggle:hover{background:#fff}' +
      '.cloud-toggle .cloud-ico{font-size:14px;line-height:1}' +
      '.cloud-toggle .cloud-dot{width:7px;height:7px;border-radius:50%;background:#8a9493;display:inline-block}' +
      '.cloud-toggle .cloud-dot.ok{background:#2f9e5b}' +
      '.cloud-toggle .cloud-dot.sync{background:#d98b1f}' +
      '.cloud-toggle .cloud-dot.error{background:#c0392b}' +
      '.cloud-toggle .cloud-text{max-width:6.5em;overflow:hidden;text-overflow:ellipsis}' +
      '@media(max-width:720px){.cloud-toggle .cloud-text{display:none}}' +
      '.cloud-modal{position:fixed;inset:0;background:rgba(20,24,24,.45);display:none;align-items:center;justify-content:center;z-index:9999;padding:16px}' +
      '.cloud-modal.open{display:flex}' +
      '.cloud-card{width:min(430px,100%);max-height:86vh;overflow:auto;background:var(--paper-2,#fffdf8);color:var(--ink,#1e2f2f);border:1px solid var(--line,#ddd4c4);border-radius:16px;box-shadow:0 18px 60px rgba(0,0,0,.28);padding:18px 18px 16px;font-size:14px;line-height:1.55}' +
      '.cloud-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}' +
      '.cloud-title{font-size:17px;letter-spacing:.5px}' +
      '.cloud-close{border:none;background:transparent;font-size:22px;line-height:1;cursor:pointer;color:var(--muted,#6b7473);padding:2px 6px}' +
      '.cloud-tabs{display:flex;gap:6px;margin-bottom:12px}' +
      '.cloud-tab{flex:1;text-align:center;border:1px solid var(--line,#ddd4c4);background:transparent;color:var(--ink-soft,#3c4f4f);border-radius:9px;padding:6px 4px;font:inherit;font-size:13px;cursor:pointer}' +
      '.cloud-tab.on{background:var(--accent,#1e5c58);border-color:var(--accent,#1e5c58);color:#fff}' +
      '.cloud-form{display:flex;flex-direction:column;gap:9px}' +
      '.cloud-field{display:flex;flex-direction:column;gap:3px}' +
      '.cloud-field label{font-size:12px;color:var(--muted,#6b7473)}' +
      '.cloud-field input{width:100%;box-sizing:border-box;border:1px solid var(--line,#ddd4c4);border-radius:9px;padding:8px 10px;font:inherit;font-size:14px;background:#fff;color:var(--ink,#1e2f2f)}' +
      '.cloud-field input:focus{outline:2px solid rgba(30,92,88,.25);border-color:var(--accent,#1e5c58)}' +
      '.cloud-form button[type=submit]{margin-top:4px;border:none;border-radius:10px;background:var(--accent,#1e5c58);color:#fff;padding:9px 12px;font:inherit;font-size:14px;cursor:pointer}' +
      '.cloud-form button[type=submit]:disabled{opacity:.6;cursor:default}' +
      '.cloud-error{margin:0 0 10px;padding:8px 10px;border-radius:9px;background:#fbe9e7;color:#a83222;font-size:13px;word-break:break-all}' +
      '.cloud-note{margin:12px 0 0;font-size:12px;color:var(--muted,#6b7473);line-height:1.6}' +
      '.cloud-hint{font-size:12px;color:var(--muted,#6b7473);margin:0}' +
      '.cloud-account{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line,#ddd4c4);border-radius:12px;background:#fff;margin-bottom:10px}' +
      '.cloud-avatar{width:38px;height:38px;border-radius:50%;background:var(--accent-soft,#e6f0ed);display:flex;align-items:center;justify-content:center;font-size:19px;flex:none}' +
      '.cloud-account strong{display:block;font-size:15px}' +
      '.cloud-account span{font-size:12px;color:var(--muted,#6b7473);display:block;margin-top:1px}' +
      '.cloud-status-line{font-size:13px;margin:0 0 10px;color:var(--ink-soft,#3c4f4f)}' +
      '.cloud-status-line.bad{color:#a83222}' +
      '.cloud-actions{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}' +
      '.cloud-actions .btn{flex:1;min-width:90px}' +
      '.cloud-sub-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}' +
      '.cloud-mini{padding:3px 9px;font-size:12px}' +
      '.cloud-subs{max-height:200px;overflow:auto;border:1px solid var(--line,#ddd4c4);border-radius:10px;background:#fff}' +
      '.cloud-sub-row{padding:8px 10px;border-bottom:1px solid var(--line,#ddd4c4);font-size:12.5px}' +
      '.cloud-sub-row:last-child{border-bottom:none}' +
      '.cloud-sub-row strong{display:block;font-size:13px;margin-bottom:2px}' +
      '.cloud-sub-row .tag{display:inline-block;border-radius:6px;padding:1px 6px;font-size:11px;margin-right:6px;background:var(--accent-soft,#e6f0ed)}' +
      '.cloud-sub-row .tag.ok{background:#e2f4e8;color:#1e7a3c}' +
      '.cloud-sub-row .tag.bad{background:#fbe9e7;color:#a83222}' +
      '.cloud-sub-row .muted{color:var(--muted,#6b7473)}' +
      '.cloud-toast{position:fixed;left:50%;bottom:26px;transform:translate(-50%,12px);background:#233;color:#fff;padding:9px 16px;border-radius:10px;font-size:13px;z-index:10000;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;max-width:86vw;text-align:center}' +
      '.cloud-toast.show{opacity:1;transform:translate(-50%,0)}' +
      '.cloud-toast.bad{background:#a83222}';
    var st = document.createElement('style');
    st.id = 'cloud-style';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function cloudToast(msg, isErr) {
    var el = document.getElementById('cloud-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'cloud-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = 'cloud-toast show' + (isErr ? ' bad' : '');
    clearTimeout(cloudToast._timer);
    cloudToast._timer = setTimeout(function () { el.className = 'cloud-toast'; }, 3200);
  }

  function ensureHeaderButton() {
    if (document.getElementById('cloud-toggle')) return;
    var anchor = document.getElementById('theme-settings-toggle');
    if (!anchor || !anchor.parentNode) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'cloud-toggle';
    btn.className = 'cloud-toggle';
    btn.setAttribute('aria-label', '云同步与账号');
    btn.addEventListener('click', function () { openModal(cloudState.token && cloudState.user ? 'account' : 'login'); });
    anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    updateHeaderButton();
  }
  function updateHeaderButton() {
    var btn = document.getElementById('cloud-toggle');
    if (!btn) return;
    var text = '未登录';
    var dot = '';
    if (cloudState.token && cloudState.user) {
      if (cloudState.status === 'syncing') { text = '同步中…'; dot = 'sync'; }
      else if (cloudState.status === 'error') { text = '同步失败'; dot = 'error'; }
      else { text = '云端已登录'; dot = 'ok'; }
    } else { text = '登录 / 同步'; }
    btn.innerHTML = '<span class="cloud-ico" aria-hidden="true">☁</span><span class="cloud-dot' + (dot ? ' ' + dot : '') + '"></span><span class="cloud-text">' + esc(text) + '</span>';
    btn.title = (cloudState.user && cloudState.user.name) ? (cloudState.user.name + ' · 点击管理云同步') : '登录后可云同步与云端投稿';
  }

  function fieldHtml(id, label, inputAttrs) {
    return '<div class="cloud-field"><label for="' + id + '">' + esc(label) + '</label><input id="' + id + '" ' + inputAttrs + '></div>';
  }
  function statusText() {
    if (cloudState.status === 'syncing') return '正在同步…';
    if (cloudState.status === 'synced') return '已同步' + (cloudState.lastSyncAt ? ' · 最近同步 ' + fmtTime(cloudState.lastSyncAt) : '');
    if (cloudState.status === 'error') return '同步失败：' + (cloudState.lastError || '请稍后重试');
    return '已登录，等待同步';
  }
  function submissionsHtml() {
    if (cloudState.submissionsLoading && !cloudState.submissions) return '<div class="cloud-sub-row muted">正在读取投稿记录…</div>';
    if (cloudState.submissionsError) return '<div class="cloud-sub-row"><span class="tag bad">读取失败</span>' + esc(cloudState.submissionsError) + '</div>';
    if (!Array.isArray(cloudState.submissions)) return '';
    if (!cloudState.submissions.length) return '<div class="cloud-sub-row muted">还没有云端投稿。上传新题或错题时，登录后会自动提交审核。</div>';
    var statusLabel = { pending: '待审核', approved: '已通过', rejected: '已拒绝' };
    return cloudState.submissions.map(function (u) {
      var p = u.payload || {};
      var st = u.status || 'pending';
      var cls = st === 'approved' ? ' ok' : (st === 'rejected' ? ' bad' : '');
      return '<div class="cloud-sub-row"><strong>' + esc(p.title || '未命名题目') + '</strong>' +
        '<span class="tag' + cls + '">' + (statusLabel[st] || st) + '</span>' +
        '<span class="muted">' + (u.kind === 'wrong' ? '错题' : '新题') + ' · ' + esc(fmtTime(u.created_at)) + '</span>' +
        (u.reason ? '<div class="muted">审核意见：' + esc(u.reason) + '</div>' : '') +
        '</div>';
    }).join('');
  }

  function renderModal() {
    var modal = ensureModal();
    var body = document.getElementById('cloud-card-body');
    if (!body) return;
    modal.classList.toggle('open', !!cloudState.modalOpen);
    if (!cloudState.modalOpen) return;
    var html = '';
    if (!cloudState.token || !cloudState.user) {
      var view = (cloudState.modalView === 'register') ? 'register' : (cloudState.modalView === 'reset' ? 'reset' : 'login');
      html += '<div class="cloud-head"><strong class="cloud-title">登录后开启云同步</strong><button type="button" class="cloud-close" data-cloud-action="close" aria-label="关闭">×</button></div>';
      html += '<div class="cloud-tabs">' +
        '<button type="button" class="cloud-tab' + (view === 'login' ? ' on' : '') + '" data-cloud-action="tab" data-cloud-tab="login">登录</button>' +
        '<button type="button" class="cloud-tab' + (view === 'register' ? ' on' : '') + '" data-cloud-action="tab" data-cloud-tab="register">注册</button>' +
        '<button type="button" class="cloud-tab' + (view === 'reset' ? ' on' : '') + '" data-cloud-action="tab" data-cloud-tab="reset">找回密码</button>' +
        '</div>';
      if (cloudState.modalError) html += '<div class="cloud-error">' + esc(cloudState.modalError) + '</div>';
      html += '<form class="cloud-form" data-cloud-form="' + view + '">';
      if (view === 'login') {
        html += fieldHtml('cloud-login-id', '学号', 'type="text" autocomplete="username" placeholder="输入你的学号"');
        html += fieldHtml('cloud-login-pwd', '密码', 'type="password" autocomplete="current-password" placeholder="输入密码"');
        html += '<button type="submit"' + (cloudState.modalBusy ? ' disabled' : '') + '>' + (cloudState.modalBusy ? '登录中…' : '登录') + '</button>';
      } else if (view === 'register') {
        html += fieldHtml('cloud-reg-id', '学号', 'type="text" autocomplete="username" placeholder="3~24 位字母/数字/下划线"');
        html += fieldHtml('cloud-reg-name', '姓名', 'type="text" placeholder="填写真实姓名"');
        html += fieldHtml('cloud-reg-class', '班级（选填）', 'type="text" placeholder="如 电专 2401"');
        html += fieldHtml('cloud-reg-phone', '手机号后四位（选填，用于找回密码）', 'type="text" inputmode="numeric" maxlength="4" placeholder="4 位数字"');
        html += fieldHtml('cloud-reg-pwd', '设置密码', 'type="password" autocomplete="new-password" placeholder="6~64 位"');
        html += fieldHtml('cloud-reg-pwd2', '确认密码', 'type="password" autocomplete="new-password" placeholder="再输入一次密码"');
        html += fieldHtml('cloud-reg-code', '邀请码', 'type="text" placeholder="向老师获取的邀请码"');
        html += '<button type="submit"' + (cloudState.modalBusy ? ' disabled' : '') + '>' + (cloudState.modalBusy ? '注册中…' : '注册并登录') + '</button>';
      } else {
        html += fieldHtml('cloud-rst-id', '学号', 'type="text" autocomplete="username" placeholder="输入你的学号"');
        html += fieldHtml('cloud-rst-tail', '预留手机号后四位', 'type="text" inputmode="numeric" maxlength="4" placeholder="4 位数字"');
        html += fieldHtml('cloud-rst-pwd', '新密码', 'type="password" autocomplete="new-password" placeholder="6~64 位"');
        html += fieldHtml('cloud-rst-pwd2', '确认新密码', 'type="password" autocomplete="new-password" placeholder="再输入一次新密码"');
        html += '<button type="submit"' + (cloudState.modalBusy ? ' disabled' : '') + '>' + (cloudState.modalBusy ? '提交中…' : '重置密码') + '</button>';
      }
      html += '</form>';
      html += '<p class="cloud-note">未登录也可以离线使用本机功能，数据只保存在这台设备上；登录后错题、笔记、收藏、进度、考试记录和上传图片会自动同步到云端，换设备登录即可恢复。</p>';
    } else {
      var u = cloudState.user || {};
      html += '<div class="cloud-head"><strong class="cloud-title">云同步与账号</strong><button type="button" class="cloud-close" data-cloud-action="close" aria-label="关闭">×</button></div>';
      html += '<div class="cloud-account"><div class="cloud-avatar" aria-hidden="true">☁</div><div><strong>' + esc(u.name || '同学') + '</strong><span>' +
        esc((u.className ? u.className + ' · ' : '') + (u.studentId ? '学号 ' + u.studentId : '')) + '</span></div></div>';
      html += '<div class="cloud-status-line' + (cloudState.status === 'error' ? ' bad' : '') + '">' + esc(statusText()) + '</div>';
      if (cloudState.lastError && cloudState.status === 'error') html += '<div class="cloud-error">' + esc(cloudState.lastError) + '</div>';
      html += '<div class="cloud-actions">' +
        '<button type="button" class="btn btn-primary" data-cloud-action="sync"' + (cloudState.syncing ? ' disabled' : '') + '>' + (cloudState.syncing ? '同步中…' : '立即同步') + '</button>' +
        '<button type="button" class="btn" data-cloud-action="refresh-public">刷新公共题库</button>' +
        '<button type="button" class="btn" data-cloud-action="logout">退出登录</button>' +
        '</div>';
      html += '<div class="cloud-sub-head"><strong>我的云端投稿</strong><button type="button" class="btn cloud-mini" data-cloud-action="refresh-subs">刷新</button></div>';
      html += '<div class="cloud-subs">' + submissionsHtml() + '</div>';
      html += '<p class="cloud-note">上传新题或错题时，登录后会自动提交云端审核；老师在管理后台通过后进入公共题库。退出登录不会删除本机数据；本机删除某个条目会同步删除云端对应条目。</p>';
    }
    body.innerHTML = html;
  }

  function ensureModal() {
    var existing = document.getElementById('cloud-modal');
    if (existing) return existing;
    var modal = document.createElement('div');
    modal.id = 'cloud-modal';
    modal.className = 'cloud-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = '<div class="cloud-card"><div id="cloud-card-body"></div></div>';
    modal.addEventListener('click', function (e) {
      if (e.target === modal) { closeModal(); return; }
      var t = e.target.closest ? e.target.closest('[data-cloud-action]') : null;
      if (!t) return;
      var act = t.getAttribute('data-cloud-action');
      if (act === 'close') { e.preventDefault(); closeModal(); }
      else if (act === 'tab') {
        e.preventDefault();
        cloudState.modalView = t.getAttribute('data-cloud-tab') || 'login';
        cloudState.modalError = '';
        renderModal();
      }
      else if (act === 'sync') { e.preventDefault(); syncNow(); }
      else if (act === 'logout') { e.preventDefault(); doLogout(); }
      else if (act === 'refresh-subs') { e.preventDefault(); loadSubmissions(); }
      else if (act === 'refresh-public') { e.preventDefault(); refreshPublic().then(function () { cloudToast('公共题库已刷新'); }); }
    });
    modal.addEventListener('submit', function (e) {
      var form = e.target;
      if (!form || !form.getAttribute) return;
      var kind = form.getAttribute('data-cloud-form');
      if (!kind) return;
      e.preventDefault();
      if (kind === 'login') {
        var sid = (document.getElementById('cloud-login-id') || {}).value || '';
        var pwd = (document.getElementById('cloud-login-pwd') || {}).value || '';
        if (!sid.trim() || !pwd) { cloudState.modalError = '请填写学号和密码'; renderModal(); return; }
        doLogin(sid.trim(), pwd);
      } else if (kind === 'register') {
        var data = {
          studentId: String(((document.getElementById('cloud-reg-id') || {}).value || '')).trim(),
          name: String(((document.getElementById('cloud-reg-name') || {}).value || '')).trim(),
          className: String(((document.getElementById('cloud-reg-class') || {}).value || '')).trim(),
          phoneTail: String(((document.getElementById('cloud-reg-phone') || {}).value || '')).trim(),
          password: String((document.getElementById('cloud-reg-pwd') || {}).value || ''),
          inviteCode: String(((document.getElementById('cloud-reg-code') || {}).value || '')).trim()
        };
        var pwd2 = String((document.getElementById('cloud-reg-pwd2') || {}).value || '');
        if (!/^[A-Za-z0-9_-]{3,24}$/.test(data.studentId)) { cloudState.modalError = '学号需为 3~24 位字母、数字、下划线或短横线'; renderModal(); return; }
        if (!data.name) { cloudState.modalError = '请填写姓名'; renderModal(); return; }
        if (data.phoneTail && !/^\d{4}$/.test(data.phoneTail)) { cloudState.modalError = '手机号后四位应为 4 位数字'; renderModal(); return; }
        if (data.password.length < 6 || data.password.length > 64) { cloudState.modalError = '密码长度需为 6~64 位'; renderModal(); return; }
        if (data.password !== pwd2) { cloudState.modalError = '两次输入的密码不一致'; renderModal(); return; }
        if (!data.inviteCode) { cloudState.modalError = '请填写邀请码（向老师获取）'; renderModal(); return; }
        doRegister(data);
      } else if (kind === 'reset') {
        var rid = String(((document.getElementById('cloud-rst-id') || {}).value || '')).trim();
        var rtail = String(((document.getElementById('cloud-rst-tail') || {}).value || '')).trim();
        var rpwd = String((document.getElementById('cloud-rst-pwd') || {}).value || '');
        var rpwd2 = String((document.getElementById('cloud-rst-pwd2') || {}).value || '');
        if (!rid) { cloudState.modalError = '请填写学号'; renderModal(); return; }
        if (!/^\d{4}$/.test(rtail)) { cloudState.modalError = '请填写预留手机号后四位（4 位数字）'; renderModal(); return; }
        if (rpwd.length < 6 || rpwd.length > 64) { cloudState.modalError = '新密码长度需为 6~64 位'; renderModal(); return; }
        if (rpwd !== rpwd2) { cloudState.modalError = '两次输入的新密码不一致'; renderModal(); return; }
        doResetPassword(rid, rtail, rpwd);
      }
    });
    document.body.appendChild(modal);
    return modal;
  }

  function openModal(view) {
    ensureModal();
    cloudState.modalOpen = true;
    cloudState.modalView = view || (cloudState.token && cloudState.user ? 'account' : 'login');
    cloudState.modalError = '';
    renderModal();
    if (cloudState.token && cloudState.user) loadSubmissions();
    setTimeout(function () {
      var el = document.querySelector('#cloud-modal input');
      if (el) { try { el.focus(); } catch (e) {} }
    }, 30);
  }
  function closeModal() {
    cloudState.modalOpen = false;
    var modal = document.getElementById('cloud-modal');
    if (modal) modal.classList.remove('open');
  }

  /* ------------------------------ 启动 ------------------------------ */

  function boot() {
    if (cloudState.booted) return;
    cloudState.booted = true;
    injectStyles();
    ensureHeaderButton();
    patchStorage();
    var tk = '';
    try { tk = localStorage.getItem(TOKEN_KEY) || ''; } catch (e) {}
    if (tk) {
      cloudState.token = tk;
      try { cloudState.user = JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (e) { cloudState.user = null; }
      cloudState.status = 'idle';
      updateHeaderButton();
      api('/api/me').then(function (r) {
        cloudState.user = r.profile;
        try { localStorage.setItem(USER_KEY, JSON.stringify(r.profile)); } catch (e) {}
        updateHeaderButton();
        refreshPublic();
        syncNow();
      }).catch(function (e) {
        if (e && e.status === 401) {
          setSession('', null);
          cloudState.status = 'logged-out';
          updateHeaderButton();
          refreshPublic();
        } else {
          cloudState.status = 'error';
          cloudState.lastError = (e && e.message) || '网络连接失败';
          updateHeaderButton();
          scheduleSync(5000);
        }
      });
    } else {
      cloudState.status = 'logged-out';
      updateHeaderButton();
      refreshPublic();
    }
    window.addEventListener('online', function () { if (cloudState.token) { scheduleSync(400); } });
    window.addEventListener('offline', function () {
      if (!cloudState.token) return;
      cloudState.status = 'error';
      cloudState.lastError = '已离线，联网后会自动同步';
      updateHeaderButton();
    });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && cloudState.token) scheduleSync(800);
    });
  }

  window.GAOSHU_CLOUD = {
    apiBase: API_BASE,
    state: cloudState,
    init: boot,
    syncNow: syncNow,
    refreshPublic: refreshPublic,
    submitUpload: submitUpload,
    submitUploadAuto: submitUploadAuto,
    submitUploads: submitUploads,
    openModal: openModal,
    closeModal: closeModal,
    login: doLogin,
    logout: doLogout
  };
})();
