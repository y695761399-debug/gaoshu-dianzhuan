/* 电工里的数学 · 新板块视图（列表 / 知识点详情）
   数据来自 data_emath_1/2/3.js（window.GAOSHU_EMATH_CHAPTERS）
   内容来源：《电工数学讲义》上/下 + 同学的 7 份基础问题（匿名改写）
   已学进度：通过 GAOSHU_STORAGE 的 emath 区（键 gaoshu_emath_done_v1）读写，进入数据管理备份统计与导入导出链。 */
(function () {
  'use strict';

  var DONE_KEY = 'gaoshu_emath_done_v1';
  var listState = { q: '', filter: 'all' };
  var TAG_LABEL = { concept: '概念', formula: '公式速查', example: '电工例题' };
  var DETAIL_TAG_LABEL = { concept: '概念卡', formula: '公式速查卡', example: '电工例题卡' };

  function chapters() {
    return Array.isArray(window.GAOSHU_EMATH_CHAPTERS) ? window.GAOSHU_EMATH_CHAPTERS : [];
  }
  function allPoints() {
    var out = [];
    chapters().forEach(function (ch) {
      (ch.points || []).forEach(function (p) { out.push({ chapter: ch, point: p }); });
    });
    return out;
  }
  function findPoint(id) {
    var found = null;
    chapters().forEach(function (ch) {
      if (found) return;
      (ch.points || []).forEach(function (p) {
        if (!found && p.id === id) found = { chapter: ch, point: p };
      });
    });
    return found;
  }
  function readDone() {
    try {
      if (window.GAOSHU_STORAGE && typeof window.GAOSHU_STORAGE.get === 'function') {
        var stored = window.GAOSHU_STORAGE.get('emath', []);
        if (Array.isArray(stored)) return stored.filter(function (x) { return typeof x === 'string'; });
      }
      var raw = localStorage.getItem(DONE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(function (x) { return typeof x === 'string'; }) : [];
    } catch (e) { return []; }
  }
  function writeDone(arr) {
    try {
      if (window.GAOSHU_STORAGE && typeof window.GAOSHU_STORAGE.set === 'function') {
        window.GAOSHU_STORAGE.set('emath', arr);
        return;
      }
      localStorage.setItem(DONE_KEY, JSON.stringify(arr));
    } catch (e) {}
  }
  function emathToast(msg) {
    try {
      if (typeof window.v2Toast === 'function') { window.v2Toast(msg); return; }
      var t = document.getElementById('emath-toast');
      if (!t) {
        t = document.createElement('div');
        t.id = 'emath-toast';
        t.style.cssText = 'position:fixed;left:50%;bottom:84px;transform:translateX(-50%);background:rgba(27,63,54,.94);color:#fff;padding:9px 16px;border-radius:999px;font-size:13px;z-index:2000;transition:opacity .2s;box-shadow:0 6px 18px rgba(0,0,0,.2);';
        document.body.appendChild(t);
      }
      t.textContent = msg;
      t.style.opacity = '1';
      clearTimeout(t._timer);
      t._timer = setTimeout(function () { t.style.opacity = '0'; }, 1700);
    } catch (e) {}
  }
  function isDone(id) { return readDone().indexOf(id) >= 0; }
  function setDone(id, on) {
    var arr = readDone().filter(function (x) { return x !== id; });
    if (on) arr.push(id);
    writeDone(arr);
  }
  function stats() {
    var pts = allPoints();
    var doneIds = readDone();
    var done = pts.filter(function (it) { return doneIds.indexOf(it.point.id) >= 0; }).length;
    var qidSet = {};
    pts.forEach(function (it) { (it.point.qids || []).forEach(function (qid) { qidSet[qid] = true; }); });
    return { chapters: chapters().length, total: pts.length, done: done, linkedQ: Object.keys(qidSet).length };
  }
  window.gaoshuEmathStats = stats;

  function tagHtml(p, labels) {
    return (p.tags || []).map(function (t) {
      return '<span class="ey-tag ' + escapeHtml(t) + '">' + escapeHtml(labels[t] || t) + '</span>';
    }).join('');
  }
  function stripHtml(s) {
    return String(s || '').replace(/<[^>]+>/g, ' ');
  }
  function haystackOf(ch, p) {
    var parts = [ch.no, ch.title, ch.desc, ch.sub, p.id, p.title, p.desc, p.mathWhere];
    if (p.problem) parts.push(p.problem.text, p.problem.given);
    if (p.reverse) parts.push(p.reverse.electric, p.reverse.math);
    if (p.concept) parts.push(stripHtml(p.concept.html));
    (p.formulas || []).forEach(function (f) { parts.push(f.name, f.math, f.cond); });
    if (p.example) parts.push(p.example.title, (p.example.steps || []).join(' '), p.example.answer);
    (p.mistakes || []).forEach(function (m) { parts.push(m.text, m.source); });
    return parts.join(' ').toLowerCase();
  }
  function pointMatches(ch, p) {
    if (listState.filter === 'done' && !isDone(p.id)) return false;
    if (listState.filter === 'todo' && isDone(p.id)) return false;
    var q = listState.q.trim().toLowerCase();
    if (!q) return true;
    var hay = haystackOf(ch, p);
    return q.split(/\s+/).every(function (tok) { return hay.indexOf(tok) !== -1; });
  }

  function listChaptersHtml() {
    var html = [];
    var shown = 0;
    chapters().forEach(function (ch) {
      var pts = (ch.points || []).filter(function (p) { return pointMatches(ch, p); });
      if (!pts.length) return;
      shown += pts.length;
      var doneCount = (ch.points || []).filter(function (p) { return isDone(p.id); }).length;
      var rows = pts.map(function (p) {
        var done = isDone(p.id);
        return '<a class="ey-point" href="#/emath/' + encodeURIComponent(p.id) + '">' +
          '<div class="ey-point-main">' +
            '<div class="ey-point-title">' + escapeHtml(p.title) + tagHtml(p, TAG_LABEL) +
              (done ? '<span class="ey-tag done">已学</span>' : '') + '</div>' +
            '<div class="ey-point-desc">' + escapeHtml(p.desc || '') + '</div>' +
          '</div>' +
          '<div class="ey-point-right">' +
            '<span class="qcount">挂 ' + ((p.qids || []).length) + ' 题</span>' +
            '<span class="ey-done-dot' + (done ? ' on' : '') + '" aria-label="' + (done ? '已学' : '未学') + '">' + (done ? '✓' : '') + '</span>' +
            '<span class="ey-go" aria-hidden="true">→</span>' +
          '</div>' +
        '</a>';
      }).join('');
      html.push('<section class="ey-chapter">' +
        '<div class="ey-chapter-head">' +
          '<span class="ey-chapter-no">' + escapeHtml(ch.no || '') + '</span>' +
          '<div class="ey-chapter-title"><h3>' + escapeHtml(ch.title || '') + '</h3><p>' + escapeHtml(ch.desc || ch.sub || '') + '</p></div>' +
          '<span class="ey-chapter-meta">' + (ch.points || []).length + ' 张卡 · 已学 ' + doneCount + '/' + (ch.points || []).length + '</span>' +
        '</div>' +
        '<div class="ey-points">' + rows + '</div>' +
      '</section>');
    });
    if (!shown) {
      html.push('<div class="ey-empty"><strong>没有匹配的知识点卡</strong><p>换个关键词，或点击「全部」查看全部 9 章。</p></div>');
    } else if (listState.q.trim() || listState.filter !== 'all') {
      html.unshift('<p class="ey-result" id="ey-result">当前显示 <strong>' + shown + '</strong> 张知识点卡</p>');
    } else {
      html.unshift('<p class="ey-result" id="ey-result">共 <strong>' + shown + '</strong> 张知识点卡</p>');
    }
    return html.join('');
  }

  function filterBtn(label, key) {
    return '<button type="button" data-emath-filter="' + key + '"' + (listState.filter === key ? ' class="on"' : '') + '>' + label + '</button>';
  }

  function renderEmathView() {
    var s = stats();
    var all = allPoints();
    var qids = {};
    all.forEach(function (it) { (it.point.qids || []).forEach(function (id) { qids[id] = true; }); });
    var html = '<div class="ey-wrap">' +
      '<div class="ey-crumb"><a href="#/home">首页</a><span class="sep">/</span><span>电工里的数学</span></div>' +
      '<section class="ey-hero">' +
        '<div class="ey-hero-kicker">新板块 · 案例倒查</div>' +
        '<h1>电工里的数学</h1>' +
        '<p>专业课里先用到的数学，按《电工数学讲义》上/下 9 章整理成知识点卡：先看电工里的真实问题，再倒推到用到的数学，标注对应高数章节，学完直接去题库练。</p>' +
        '<div class="ey-hero-stats">' +
          '<span class="ey-chip-stat"><b>' + s.chapters + '</b> 章</span>' +
          '<span class="ey-chip-stat"><b>' + s.total + '</b> 个知识点卡</span>' +
          '<span class="ey-chip-stat"><b>' + Object.keys(qids).length + '</b> 道挂题</span>' +
          '<span class="ey-chip-stat"><b>' + s.done + '</b> 已学</span>' +
        '</div>' +
      '</section>' +
      '<div class="ey-toolbar">' +
        '<label class="ey-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
          '<input type="search" id="ey-search" placeholder="搜知识点，如“复数阻抗”“傅立叶系数”“时间常数”……" value="' + escapeHtml(listState.q) + '" aria-label="搜索知识点"></label>' +
        '<div class="ey-filter" id="ey-filter">' +
          filterBtn('全部 ' + s.chapters + ' 章', 'all') +
          filterBtn('未学 ' + (s.total - s.done), 'todo') +
          filterBtn('已学 ' + s.done, 'done') +
        '</div>' +
      '</div>' +
      '<div id="ey-chapters">' + listChaptersHtml() + '</div>' +
      '<p class="ey-footnote">内容来源：《电工数学讲义》上/下册（9 章）· 同学的 7 份基础问题（匿名改写进知识点）· 点击卡片查看详情，「标记已学」后挂的题会进入今日复习。</p>' +
    '</div>';
    app.innerHTML = html;
    if (!window.__keepScrollRender) window.scrollTo(0, 0);

    var search = document.getElementById('ey-search');
    if (search) {
      search.addEventListener('input', function () {
        listState.q = search.value || '';
        var box = document.getElementById('ey-chapters');
        if (box) { box.innerHTML = listChaptersHtml(); if (typeof typesetMath === 'function') typesetMath(box); }
      });
    }
    var filter = document.getElementById('ey-filter');
    if (filter) {
      filter.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-emath-filter]');
        if (!btn) return;
        listState.filter = btn.getAttribute('data-emath-filter') || 'all';
        filter.querySelectorAll('button').forEach(function (b) {
          b.classList.toggle('on', b.getAttribute('data-emath-filter') === listState.filter);
        });
        var box = document.getElementById('ey-chapters');
        if (box) { box.innerHTML = listChaptersHtml(); if (typeof typesetMath === 'function') typesetMath(box); }
      });
    }
  }

  function blockHead(num, text) {
    return '<div class="ey-block-kicker"><span class="num">' + num + '</span>' + escapeHtml(text) + '</div>';
  }

  function conceptHtml(p) {
    var c = p.concept || {};
    var fig = c.fig ? '<figure class="ey-fig">' + c.fig + '</figure>' : '';
    return '<div class="ey-concept">' +
      '<div>' + (c.html || '') + '</div>' +
      fig +
    '</div>';
  }

  function formulasHtml(p) {
    var list = p.formulas || [];
    if (!list.length) return '';
    return '<div class="ey-formula-grid">' + list.map(function (f) {
      return '<div class="ey-formula">' +
        '<div class="fname">' + escapeHtml(f.name || '') + '</div>' +
        '<div class="fmath">' + escapeHtml(f.math || '') + '</div>' +
        (f.cond ? '<div class="fcond">' + escapeHtml(f.cond) + '</div>' : '') +
      '</div>';
    }).join('') + '</div>';
  }

  function exampleHtml(p) {
    var ex = p.example;
    if (!ex) return '';
    var steps = (ex.steps || []).map(function (step) {
      return '<li>' + escapeHtml(step) + '</li>';
    });
    if (ex.answer) steps.push('<li class="ans">答案：' + escapeHtml(ex.answer) + '</li>');
    return (ex.title ? '<h3 class="ey-example-title">' + escapeHtml(ex.title) + '</h3>' : '') +
      '<ol class="ey-steps">' + steps.join('') + '</ol>';
  }

  function mistakesHtml(p) {
    var list = p.mistakes || [];
    if (!list.length) return '';
    return list.map(function (m) {
      return '<div class="ey-mistake"><span class="mk">!</span><div>' + escapeHtml(m.text || '') +
        (m.source ? '<span class="q">来源：' + escapeHtml(m.source) + '</span>' : '') +
      '</div></div>';
    }).join('');
  }

  function selfcheckHtml(p) {
    var qids = (p.qids || []).filter(function (id) { return !!qById[id]; });
    if (!qids.length) {
      return '<div class="ey-selfcheck"><span class="label">题库暂无直接对应题目</span>' +
        '<span class="ey-empty-note">当前高数题库覆盖「函数与极限 / 导数与微分 / 导数的应用 / 不定积分」四章；这一章的内容题库还没收录对应题，后续补充后会挂上。</span></div>';
    }
    var chips = qids.map(function (id) {
      var q = qById[id];
      var idx = (qIndex[id] != null) ? ('00' + (qIndex[id] + 1)).slice(-3) : '—';
      return '<a class="ey-qchip" href="#/q/' + encodeURIComponent(id) + '" title="' + escapeHtml(q.title || id) + '">' +
        '<b>第 ' + idx + ' 题</b> ' + escapeHtml(q.title || id) + '</a>';
    }).join('');
    var practiceHref = '#/questions?ids=' + encodeURIComponent(qids.join('|'));
    return '<div class="ey-selfcheck">' +
      '<span class="label">挂到题库的题：</span>' + chips +
      '<a class="go-practice" href="' + practiceHref + '">去题库练这 ' + qids.length + ' 题 →</a>' +
    '</div>';
  }

  /* 标记已学：把挂到题库的题放进今日复习（待验证），不覆盖已有的掌握度 */
  function linkQuestionsToReview(qids) {
    var now = Date.now();
    var changed = false;
    (qids || []).forEach(function (id) {
      if (!qById[id]) return;
      if (masteryOf(id)) return;
      var rec = progressMap[id] || { attempts: 0, correctCount: 0 };
      rec.attempts = (rec.attempts || 0) + 1;
      rec.correctCount = (rec.correctCount || 0) + 1;
      rec.mastery = 'mastered';
      rec.verified = false;
      rec.lastResult = 'correct';
      rec.lastReviewAt = now;
      if (typeof scheduleReviewRecord === 'function') scheduleReviewRecord(rec, 'mastered', now);
      progressMap[id] = rec;
      changed = true;
    });
    if (changed && typeof saveProgress === 'function') saveProgress();
    return changed;
  }

  function renderEmathDetail(id) {
    var hit = findPoint(id);
    if (!hit) {
      app.innerHTML = '<div class="detail"><a class="back-link" href="#/emath">← 返回电工里的数学</a>' +
        '<div class="empty-state"><strong>没有找到这个知识点</strong><p>它可能已被移除，或链接写错了。</p></div></div>';
      return;
    }
    var ch = hit.chapter;
    var p = hit.point;
    var done = isDone(p.id);
    var prob = p.problem || {};
    var rev = p.reverse || {};
    var qids = (p.qids || []).filter(function (qid) { return !!qById[qid]; });
    var html = '<div class="ey-detail">' +
      '<div class="ey-crumb"><a href="#/home">首页</a><span class="sep">/</span><a href="#/emath">电工里的数学</a><span class="sep">/</span><span>' + escapeHtml(ch.no + ' ' + ch.title) + '</span><span class="sep">/</span><span>' + escapeHtml(p.title) + '</span></div>' +
      '<div class="ey-detail-head">' +
        '<a class="ey-detail-back" href="#/emath" aria-label="返回列表">←</a>' +
        '<div class="ey-detail-headmain">' +
          '<div class="ey-detail-chapter">第 ' + escapeHtml(ch.no || '') + ' 章 · ' + escapeHtml(ch.title || '') + '</div>' +
          '<h1>' + escapeHtml(p.title) + '</h1>' +
          '<div class="ey-detail-badges">' + tagHtml(p, DETAIL_TAG_LABEL) +
            '<span class="ey-mathwhere">' + escapeHtml(p.mathWhere || '') + '</span>' +
          '</div>' +
        '</div>' +
        '<button class="ey-master-btn' + (done ? ' on' : '') + '" type="button" id="ey-master-btn" data-emath-master="' + escapeHtml(p.id) + '">' + (done ? '已学 ✓' : '标记已学') + '</button>' +
      '</div>' +
      '<section class="ey-block lead">' +
        blockHead(1, '电工里的问题（先看问题）') +
        '<div class="ey-problem"><span class="ask">题目：</span>' + escapeHtml(prob.text || '') +
          (prob.given ? '<div class="given">已知：' + escapeHtml(prob.given) + '</div>' : '') +
        '</div>' +
        (rev.electric || rev.math ? '<div class="ey-reverse">' +
          '<div class="ey-rev-card electric"><b>电工里的说法</b>' + escapeHtml(rev.electric || '') + '</div>' +
          '<div class="ey-arrow" aria-hidden="true">→</div>' +
          '<div class="ey-rev-card math"><b>倒推到的数学</b>' + escapeHtml(rev.math || '') + '</div>' +
        '</div>' : '') +
      '</section>' +
      '<section class="ey-block">' +
        blockHead(2, '概念卡 · 定义 + 直观图示') +
        conceptHtml(p) +
      '</section>' +
      ((p.formulas || []).length ? '<section class="ey-block">' + blockHead(3, '公式速查卡') + formulasHtml(p) + '</section>' : '') +
      (p.example ? '<section class="ey-block">' + blockHead(4, '专业例题卡 · 一步一步算') + exampleHtml(p) + '</section>' : '') +
      ((p.mistakes || []).length ? '<section class="ey-block">' + blockHead(5, '同学常问 · 易错点') + mistakesHtml(p) + '</section>' : '') +
      '<section class="ey-block">' + blockHead(6, '自测跳转 · 学完练几题') + selfcheckHtml(p) + '</section>' +
      '<p class="ey-footnote">标记已学后，挂到题库的题会进入今日复习（待验证）；已掌握过的题保持原掌握度不变。</p>' +
    '</div>';
    app.innerHTML = html;
    window.scrollTo(0, 0);

    var btn = document.getElementById('ey-master-btn');
    if (btn) {
      btn.addEventListener('click', function () {
        var on = !isDone(p.id);
        setDone(p.id, on);
        if (on) linkQuestionsToReview(qids);
        btn.classList.toggle('on', on);
        btn.textContent = on ? '已学 ✓' : '标记已学';
        emathToast(on ? '已标记已学，挂接的题会进入今日复习' : '已取消已学');
        if (typeof renderSidebar === 'function') renderSidebar(parseRoute());
      });
    }
  }

  window.renderEmathView = renderEmathView;
  window.renderEmathDetail = renderEmathDetail;
})();
