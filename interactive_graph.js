/* 高等数学题库 · 可拖动交互函数图 / 几何图
 * 用法：window.GAOSHU_INTERACTIVE.mount(container, spec)
 * 支持：curves / paramCurves / areas / points / params / vlines / hlines / segments / polygons / circles / texts
 * 纯 SVG，无外部依赖。
 */
(function () {
  'use strict';

  const W = 720, H = 400;
  const PAD = { left: 54, right: 18, top: 20, bottom: 66 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const PALETTE = ['#1e5c58', '#9a3f2d', '#285586', '#b07d2b', '#6b4ca0', '#6b7473'];

  function fmt(v) {
    if (!isFinite(v)) return '—';
    const r = Math.round(v * 1000) / 1000;
    return String(r);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function niceStep(range, target) {
    const raw = range / Math.max(1, target);
    const p = Math.pow(10, Math.floor(Math.log10(raw || 1)));
    const n = raw / p;
    let m;
    if (n < 1.5) m = 1;
    else if (n < 3) m = 2;
    else if (n < 7) m = 5;
    else m = 10;
    return m * p;
  }
  function compileExpr(expr, paramKeys, varName) {
    if (typeof expr === 'number') {
      return function () { return expr; };
    }
    const vn = varName || 'x';
    try {
      const fn = new Function(vn, ...paramKeys, 'pi', 'e',
        'with (Math) { return (' + expr + '); }');
      return function (v, params) {
        try {
          const args = [v];
          for (let i = 0; i < paramKeys.length; i++) args.push(params[paramKeys[i]]);
          args.push(Math.PI, Math.E);
          const r = fn.apply(null, args);
          return (typeof r === 'number' && isFinite(r)) ? r : null;
        } catch (e) { return null; }
      };
    } catch (e) {
      console.error('igraph compile expr failed:', expr, e);
      return function () { return null; };
    }
  }

  function compileExpr3(expr, paramKeys, varNames) {
    if (typeof expr === 'number') {
      return function () { return expr; };
    }
    const vn = varNames || [];
    try {
      const fn = new Function(...vn, ...paramKeys, 'pi', 'e',
        'with (Math) { return (' + expr + '); }');
      return function (args, params) {
        try {
          const a = args ? args.slice() : [];
          for (let i = 0; i < paramKeys.length; i++) a.push(params[paramKeys[i]]);
          a.push(Math.PI, Math.E);
          const r = fn.apply(null, a);
          return (typeof r === 'number' && isFinite(r)) ? r : null;
        } catch (e) { return null; }
      };
    } catch (e) {
      console.error('igraph3 compile expr failed:', expr, e);
      return function () { return null; };
    }
  }

  function mount3d(container, spec) {
    const W3 = W, H3 = H;
    const paramSpecs = spec.params || [];
    const paramKeys = paramSpecs.map(function (p) { return p.key; });
    const defaults = {};
    const params = {};
    paramSpecs.forEach(function (p) { defaults[p.key] = p.value; params[p.key] = p.value; });

    function clamp3(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function compile3(expr, varNames) { return compileExpr3(expr, paramKeys, varNames || []); }
    function evalScalar(v) {
      if (typeof v === 'number') return v;
      if (typeof v === 'string') {
        if (Object.prototype.hasOwnProperty.call(params, v)) return params[v];
        const r = compile3(v, [])([], params);
        if (r !== null) return r;
        const n = parseFloat(v);
        return isFinite(n) ? n : 0;
      }
      return Number(v) || 0;
    }

    const surfaces = (spec.surfaces || []).map(function (s, i) {
      return {
        spec: s,
        fx: compile3(s.xExpr, ['u', 'v']),
        fy: compile3(s.yExpr, ['u', 'v']),
        fz: compile3(s.zExpr, ['u', 'v']),
        color: s.color || PALETTE[i % PALETTE.length],
        nu: s.samplesU || 30,
        nv: s.samplesV || 14,
        opacity: s.opacity != null ? s.opacity : 0.42,
        wire: s.wire !== false,
        wireOpacity: s.wireOpacity != null ? s.wireOpacity : 0.16
      };
    });
    const curves3d = (spec.curves3d || []).map(function (c, i) {
      return {
        spec: c,
        fx: compile3(c.xExpr, ['t']),
        fy: compile3(c.yExpr, ['t']),
        fz: compile3(c.zExpr, ['t']),
        color: c.color || PALETTE[i % PALETTE.length],
        width: c.width || 2.4,
        dash: !!c.dash
      };
    });
    const lines3d = (spec.lines3d || []).map(function (l) {
      return {
        spec: l,
        from: (l.from || [0, 0, 0]).map(function (e) { return compile3(e, []); }),
        to: (l.to || [0, 0, 0]).map(function (e) { return compile3(e, []); }),
        color: l.color || '#285586',
        width: l.width || 1.8,
        arrow: !!l.arrow
      };
    });
    const polygons3d = (spec.polygons3d || []).map(function (p, i) {
      return {
        spec: p,
        points: (p.points || []).map(function (pt) {
          return pt.map(function (e) { return compile3(e, []); });
        }),
        color: p.color || PALETTE[i % PALETTE.length],
        fillOpacity: p.fillOpacity != null ? p.fillOpacity : 0.38,
        stroke: p.stroke !== false,
        strokeOpacity: p.strokeOpacity != null ? p.strokeOpacity : 0.6
      };
    });
    const points3d = (spec.points3d || []).map(function (p, i) {
      const at = p.at || [0, 0, 0];
      return {
        spec: p,
        f: at.map(function (e) { return compile3(e, []); }),
        color: p.color || PALETTE[i % PALETTE.length]
      };
    });
    const readouts = (spec.readouts || []).map(function (r) {
      return { label: r.label || '', fn: compile3(r.expr, []) };
    });

    const xr = spec.xRange || [-1, 1];
    const yr = spec.yRange || [-1, 1];
    const zr = spec.zRange || [-1, 1];
    const cx3 = (xr[0] + xr[1]) / 2, cy3 = (yr[0] + yr[1]) / 2, cz3 = (zr[0] + zr[1]) / 2;
    const span3 = Math.max(xr[1] - xr[0], yr[1] - yr[0], zr[1] - zr[0]) || 1;
    const rx3 = xr[1] - xr[0], ry3 = yr[1] - yr[0], rz3 = zr[1] - zr[0];
    const radius3 = Math.max(0.001, 0.5 * Math.sqrt(rx3 * rx3 + ry3 * ry3 + rz3 * rz3));
    const view0 = Object.assign({ yaw: 35, pitch: 22, zoom: 1 }, spec.view || {});
    let yaw = view0.yaw * Math.PI / 180;
    let pitch = clamp3(view0.pitch * Math.PI / 180, -1.45, 1.45);
    let zoom = view0.zoom || 1;
    let drag3 = null;

    function project3(p) {
      const x = p[0] - cx3, y = p[1] - cy3, z = p[2] - cz3;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const x1 = x * cy - y * sy;
      const y1 = x * sy + y * cy;
      const z1 = z;
      const y2 = y1 * cp - z1 * sp;
      const z2 = y1 * sp + z1 * cp;
      const scale = Math.min(W3, H3) * 0.54 / radius3 * zoom;
      return { x: W3 / 2 + x1 * scale, y: H3 / 2 - z2 * scale, depth: y2 };
    }

    const LIGHT3 = (function () {
      const l = [0.35, 0.45, 0.82];
      const n = Math.sqrt(l[0] * l[0] + l[1] * l[1] + l[2] * l[2]) || 1;
      return [l[0] / n, l[1] / n, l[2] / n];
    })();
    function normal3(a, b, c) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      nx /= len; ny /= len; nz /= len;
      return [nx, ny, nz];
    }
    function hexRgb(hex) {
      const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
      if (!m) return null;
      const n = parseInt(m[1], 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    function shade3(hex, f) {
      const rgb = hexRgb(hex);
      if (!rgb) return hex;
      let r = rgb[0], g = rgb[1], b = rgb[2];
      if (f <= 1) { r *= f; g *= f; b *= f; }
      else {
        const t = Math.min(1, f - 1);
        r += (255 - r) * t; g += (255 - g) * t; b += (255 - b) * t;
      }
      return 'rgb(' + Math.round(clamp3(r, 0, 255)) + ',' + Math.round(clamp3(g, 0, 255)) + ',' + Math.round(clamp3(b, 0, 255)) + ')';
    }
    function arrowSvg(pa, pb, color, size) {
      const dx = pb.x - pa.x, dy = pb.y - pa.y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const ux = dx / len, uy = dy / len;
      const L = size || 8, Wd = (size || 8) * 0.5;
      const bx = pb.x - ux * L, by = pb.y - uy * L;
      return '<path d="M' + pb.x.toFixed(1) + ' ' + pb.y.toFixed(1) +
        ' L' + (bx - uy * Wd).toFixed(1) + ' ' + (by + ux * Wd).toFixed(1) +
        ' L' + (bx + uy * Wd).toFixed(1) + ' ' + (by - ux * Wd).toFixed(1) +
        ' Z" fill="' + color + '"/>';
    }

    const uid = 'ig3' + Math.random().toString(36).slice(2, 8);
    const interactiveHint = '拖动画面旋转视角' + (paramSpecs.length ? ' · 拖动滑块改变参数' : '');
    container.innerHTML =
      '<div class="ig-card">' +
        '<div class="ig-head"><span class="ig-badge">3D 交互图</span><span class="ig-sub">' + interactiveHint + '</span></div>' +
        '<div class="ig-canvas-wrap"><svg class="ig-svg ig-svg3d" viewBox="0 0 ' + W3 + ' ' + H3 + '" role="img" aria-label="3D 交互图：' + esc(spec.caption || '') + '" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><clipPath id="' + uid + '-clip"><rect x="0" y="0" width="' + W3 + '" height="' + H3 + '"/></clipPath></defs>' +
          '<rect x="0" y="0" width="' + W3 + '" height="' + H3 + '" fill="#fffdf8" stroke="#ddd4c4"/>' +
          '<g class="ig3-grid" clip-path="url(#' + uid + '-clip)"></g>' +
          '<g class="ig3-axes"></g>' +
          '<g class="ig3-faces" clip-path="url(#' + uid + '-clip)"></g>' +
          '<g class="ig3-lines" clip-path="url(#' + uid + '-clip)"></g>' +
          '<g class="ig3-points"></g>' +
        '</svg></div>' +
        '<div class="ig-controls"></div>' +
        '<div class="ig-readout"></div>' +
        '<div class="ig-legend"></div>' +
        (spec.caption ? '<p class="ig-caption">' + esc(spec.caption) + '</p>' : '') +
        '<div class="ig-hint">提示：拖动画面旋转视角，拖动下方滑块改变参数；点“重置”恢复默认视角与参数。</div>' +
      '</div>';

    const svg = container.querySelector('.ig-svg');
    const gridG = container.querySelector('.ig3-grid');
    const axesG = container.querySelector('.ig3-axes');
    const facesG = container.querySelector('.ig3-faces');
    const linesG = container.querySelector('.ig3-lines');
    const pointsG = container.querySelector('.ig3-points');
    const controlsEl = container.querySelector('.ig-controls');
    const readoutEl = container.querySelector('.ig-readout');
    const legendEl = container.querySelector('.ig-legend');

    let controlsHtml = '';
    paramSpecs.forEach(function (p) {
      const id = uid + '-p-' + p.key;
      controlsHtml += '<label class="ig-param" for="' + id + '"><span class="ig-param-name">' + esc(p.label) + '</span>' +
        '<input type="range" id="' + id + '" data-param="' + esc(p.key) + '" min="' + p.min + '" max="' + p.max + '" step="' + (p.step || 0.1) + '" value="' + p.value + '">' +
        '<output class="ig-param-val" data-out="' + esc(p.key) + '">' + fmt(p.value) + '</output></label>';
    });
    controlsHtml += '<button type="button" class="btn ig-reset">重置</button>';
    controlsEl.innerHTML = controlsHtml;

    let legendHtml = '';
    surfaces.forEach(function (s, i) {
      legendHtml += '<span class="ig-legend-item"><i style="background:' + s.color + '"></i>' + esc(s.spec.label || ('曲面' + (i + 1))) + '</span>';
    });
    curves3d.forEach(function (c, i) {
      legendHtml += '<span class="ig-legend-item"><i style="background:' + c.color + '"></i>' + esc(c.spec.label || ('曲线' + (i + 1))) + '</span>';
    });
    polygons3d.forEach(function (p) {
      if (p.spec.label) legendHtml += '<span class="ig-legend-item"><i style="background:' + p.color + '"></i>' + esc(p.spec.label) + '</span>';
    });
    legendEl.innerHTML = legendHtml;

    function update3() {
      let gridHtml = '';
      if (spec.grid !== false) {
        const gz = spec.gridZ != null ? Number(spec.gridZ) : (zr[0] <= 0 && zr[1] >= 0 ? 0 : zr[0]);
        const step = niceStep(span3, 6);
        for (let gx = Math.ceil(xr[0] / step) * step; gx <= xr[1] + 1e-9; gx += step) {
          const a = project3([gx, yr[0], gz]), b = project3([gx, yr[1], gz]);
          gridHtml += '<line x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '" stroke="#e6ded0" stroke-width="0.8"/>';
        }
        for (let gy = Math.ceil(yr[0] / step) * step; gy <= yr[1] + 1e-9; gy += step) {
          const a = project3([xr[0], gy, gz]), b = project3([xr[1], gy, gz]);
          gridHtml += '<line x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '" stroke="#e6ded0" stroke-width="0.8"/>';
        }
      }
      gridG.innerHTML = gridHtml;

      let axisHtml = '';
      const y0a = clamp3(0, yr[0], yr[1]), z0a = clamp3(0, zr[0], zr[1]), x0a = clamp3(0, xr[0], xr[1]);
      const axisDefs = [
        { a: [xr[0], y0a, z0a], b: [xr[1], y0a, z0a], label: 'x', color: '#6b7473' },
        { a: [x0a, yr[0], z0a], b: [x0a, yr[1], z0a], label: 'y', color: '#6b7473' },
        { a: [x0a, y0a, zr[0]], b: [x0a, y0a, zr[1]], label: 'z', color: '#285586' }
      ];
      axisDefs.forEach(function (ax) {
        const pa = project3(ax.a), pb = project3(ax.b);
        const dx = pb.x - pa.x, dy = pb.y - pa.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
        const ux = dx / len, uy = dy / len;
        axisHtml += '<line x1="' + pa.x.toFixed(1) + '" y1="' + pa.y.toFixed(1) + '" x2="' + pb.x.toFixed(1) + '" y2="' + pb.y.toFixed(1) + '" stroke="' + ax.color + '" stroke-width="1.4" opacity="0.8"/>';
        axisHtml += arrowSvg(pa, pb, ax.color, 8);
        axisHtml += '<text x="' + (pb.x + ux * 11).toFixed(1) + '" y="' + (pb.y + uy * 11 + 4).toFixed(1) + '" font-size="12" font-weight="700" fill="' + ax.color + '" text-anchor="' + (ux < 0 ? 'end' : 'start') + '">' + ax.label + '</text>';
      });
      axesG.innerHTML = axisHtml;

      const faces = [];
      surfaces.forEach(function (s) {
        const u0 = evalScalar(s.spec.uRange[0]), u1 = evalScalar(s.spec.uRange[1]);
        const v0 = evalScalar(s.spec.vRange[0]), v1 = evalScalar(s.spec.vRange[1]);
        const nu = s.nu, nv = s.nv;
        const wg = [], pg = [];
        for (let i = 0; i <= nu; i++) {
          const u = u0 + (u1 - u0) * i / nu;
          const wrow = [], prow = [];
          for (let j = 0; j <= nv; j++) {
            const v = v0 + (v1 - v0) * j / nv;
            const x = s.fx([u, v], params), y = s.fy([u, v], params), z = s.fz([u, v], params);
            if (x === null || y === null || z === null) { wrow.push(null); prow.push(null); }
            else { const w = [x, y, z]; wrow.push(w); prow.push(project3(w)); }
          }
          wg.push(wrow); pg.push(prow);
        }
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = wg[i][j], b = wg[i + 1][j], c = wg[i + 1][j + 1], d = wg[i][j + 1];
          if (!a || !b || !c || !d) continue;
          const pa = pg[i][j], pb = pg[i + 1][j], pc = pg[i + 1][j + 1], pd = pg[i][j + 1];
          if (!pa || !pb || !pc || !pd) continue;
          const n = normal3(a, b, c);
          const light = Math.abs(n[0] * LIGHT3[0] + n[1] * LIGHT3[1] + n[2] * LIGHT3[2]);
          faces.push({
            pts: [pa, pb, pc, pd],
            depth: (pa.depth + pb.depth + pc.depth + pd.depth) / 4,
            fill: shade3(s.color, 0.72 + 0.36 * light),
            opacity: s.opacity,
            stroke: s.wire ? shade3(s.color, 0.55) : null,
            strokeOpacity: s.wireOpacity,
            strokeWidth: 0.7
          });
        }
      });
      polygons3d.forEach(function (p) {
        const wpts = [], spts = [];
        for (let i = 0; i < p.points.length; i++) {
          const vals = p.points[i].map(function (f) { return f([], params); });
          if (vals.some(function (v) { return v === null; })) return;
          wpts.push(vals); spts.push(project3(vals));
        }
        if (wpts.length < 3) return;
        const n = normal3(wpts[0], wpts[1], wpts[2]);
        const light = Math.abs(n[0] * LIGHT3[0] + n[1] * LIGHT3[1] + n[2] * LIGHT3[2]);
        faces.push({
          pts: spts,
          depth: spts.reduce(function (t, q) { return t + q.depth; }, 0) / spts.length,
          fill: shade3(p.color, 0.72 + 0.36 * light),
          opacity: p.fillOpacity,
          stroke: p.stroke ? shade3(p.color, 0.55) : null,
          strokeOpacity: p.strokeOpacity,
          strokeWidth: 1.1
        });
      });
      faces.sort(function (a, b) { return a.depth - b.depth; });
      let facesHtml = '';
      faces.forEach(function (f) {
        facesHtml += '<polygon points="' + f.pts.map(function (q) { return q.x.toFixed(1) + ',' + q.y.toFixed(1); }).join(' ') +
          '" fill="' + f.fill + '" fill-opacity="' + f.opacity + '"' +
          (f.stroke ? ' stroke="' + f.stroke + '" stroke-opacity="' + f.strokeOpacity + '" stroke-width="' + f.strokeWidth + '" stroke-linejoin="round"' : '') + '/>';
      });
      facesG.innerHTML = facesHtml;

      let linesHtml = '';
      lines3d.forEach(function (l) {
        const fa = l.from.map(function (f) { return f([], params); });
        const tb = l.to.map(function (f) { return f([], params); });
        if (fa.some(function (v) { return v === null; }) || tb.some(function (v) { return v === null; })) return;
        const pa = project3(fa), pb = project3(tb);
        linesHtml += '<line x1="' + pa.x.toFixed(1) + '" y1="' + pa.y.toFixed(1) + '" x2="' + pb.x.toFixed(1) + '" y2="' + pb.y.toFixed(1) + '" stroke="' + l.color + '" stroke-width="' + l.width + '" stroke-linecap="round"/>';
        if (l.arrow) linesHtml += arrowSvg(pa, pb, l.color, 8);
        if (l.spec.label) {
          const mx = (pa.x + pb.x) / 2, my = (pa.y + pb.y) / 2;
          linesHtml += '<text x="' + (mx + 7).toFixed(1) + '" y="' + (my - 6).toFixed(1) + '" font-size="11.5" font-weight="600" fill="' + l.color + '">' + esc(l.spec.label) + '</text>';
        }
      });
      curves3d.forEach(function (c) {
        const t0 = evalScalar(c.spec.tRange[0]), t1 = evalScalar(c.spec.tRange[1]);
        const n = c.spec.samples || 160;
        let d = '', pen = false;
        for (let i = 0; i <= n; i++) {
          const t = t0 + (t1 - t0) * i / n;
          const x = c.fx([t], params), y = c.fy([t], params), z = c.fz([t], params);
          if (x === null || y === null || z === null) { pen = false; continue; }
          const q = project3([x, y, z]);
          d += (pen ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1);
          pen = true;
        }
        linesHtml += '<path d="' + d + '" fill="none" stroke="' + c.color + '" stroke-width="' + c.width + '"' +
          (c.dash ? ' stroke-dasharray="7 5"' : '') + ' stroke-linecap="round" stroke-linejoin="round"/>';
      });
      linesG.innerHTML = linesHtml;

      let pointsHtml = '';
      points3d.forEach(function (p) {
        const vals = p.f.map(function (f) { return f([], params); });
        if (vals.some(function (v) { return v === null; })) return;
        const q = project3(vals);
        pointsHtml += '<circle cx="' + q.x.toFixed(1) + '" cy="' + q.y.toFixed(1) + '" r="4.5" fill="' + p.color + '" stroke="#fffdf8" stroke-width="1.5"/>';
        if (p.spec.label) pointsHtml += '<text x="' + (q.x + 8).toFixed(1) + '" y="' + (q.y - 8).toFixed(1) + '" font-size="11.5" font-weight="600" fill="' + p.color + '">' + esc(p.spec.label) + '</text>';
      });
      pointsG.innerHTML = pointsHtml;

      let readHtml = '';
      readouts.forEach(function (r) {
        const val = r.fn([], params);
        readHtml += '<span class="ig-readout-item">' + esc(r.label + ' = ' + (val === null ? '—' : fmt(val))) + '</span>';
      });
      readoutEl.innerHTML = readHtml;

      paramSpecs.forEach(function (p) {
        const inp = controlsEl.querySelector('[data-param="' + p.key + '"]');
        const out = controlsEl.querySelector('[data-out="' + p.key + '"]');
        if (inp) inp.value = params[p.key];
        if (out) out.textContent = fmt(params[p.key]);
      });
    }

    function onDown3(e) {
      if (e.button !== undefined && e.button !== 0) return;
      drag3 = { pointerId: e.pointerId, sx: e.clientX, sy: e.clientY, yaw: yaw, pitch: pitch };
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    }
    function onMove3(e) {
      if (!drag3) return;
      const dx = e.clientX - drag3.sx, dy = e.clientY - drag3.sy;
      yaw = drag3.yaw - dx * 0.008;
      pitch = clamp3(drag3.pitch - dy * 0.008, -1.45, 1.45);
      update3();
      e.preventDefault();
    }
    function onUp3(e) {
      if (!drag3) return;
      drag3 = null;
      try { svg.releasePointerCapture(e.pointerId); } catch (err) {}
    }
    svg.addEventListener('pointerdown', onDown3);
    svg.addEventListener('pointermove', onMove3);
    svg.addEventListener('pointerup', onUp3);
    svg.addEventListener('pointercancel', onUp3);
    svg.addEventListener('pointerleave', function (e) { if (drag3) onUp3(e); });
    svg.style.touchAction = 'none';

    controlsEl.addEventListener('input', function (e) {
      const t = e.target;
      if (!t || !t.dataset || !t.dataset.param) return;
      params[t.dataset.param] = parseFloat(t.value);
      update3();
    });
    controlsEl.addEventListener('click', function (e) {
      if (e.target.closest('.ig-reset')) {
        paramSpecs.forEach(function (p) { params[p.key] = defaults[p.key]; });
        yaw = view0.yaw * Math.PI / 180;
        pitch = clamp3(view0.pitch * Math.PI / 180, -1.45, 1.45);
        zoom = view0.zoom || 1;
        update3();
      }
    });

    update3();
    return function cleanup() {
      svg.removeEventListener('pointerdown', onDown3);
      svg.removeEventListener('pointermove', onMove3);
      svg.removeEventListener('pointerup', onUp3);
      svg.removeEventListener('pointercancel', onUp3);
      drag3 = null;
    };
  }

  function mount(container, spec) {
    if (!container || !spec) return function () {};
    if (spec.type === '3d' || spec.dim === 3) return mount3d(container, spec);
    const uid = 'ig' + Math.random().toString(36).slice(2, 8);
    const xMin = spec.xRange[0], xMax = spec.xRange[1];
    const yMin = spec.yRange[0], yMax = spec.yRange[1];
    const xSpan = xMax - xMin, ySpan = yMax - yMin;

    const paramSpecs = spec.params || [];
    const paramKeys = paramSpecs.map(function (p) { return p.key; });
    const defaults = {};
    const params = {};
    paramSpecs.forEach(function (p) { defaults[p.key] = p.value; params[p.key] = p.value; });

    function compileVal(expr, varName) { return compileExpr(expr, paramKeys, varName || 'x'); }

    const curves = (spec.curves || []).map(function (c, i) {
      return {
        spec: c,
        fn: compileExpr(c.expr, paramKeys, 'x'),
        color: c.color || PALETTE[i % PALETTE.length],
        dash: c.dash || false,
        width: c.width || 2.6
      };
    });
    const paramCurves = (spec.paramCurves || []).map(function (c, i) {
      const tr = c.tRange || [0, 1];
      return {
        spec: c,
        fx: compileExpr(c.xExpr, paramKeys, 't'),
        fy: compileExpr(c.yExpr, paramKeys, 't'),
        t0: tr[0],
        t1: tr[1],
        color: c.color || PALETTE[(i + 1) % PALETTE.length],
        dash: c.dash || false,
        width: c.width || 2.4
      };
    });
    const areas = (spec.areas || []).map(function (a) {
      return {
        spec: a,
        upper: compileExpr(a.upper, paramKeys, 'x'),
        lower: compileExpr(a.lower, paramKeys, 'x'),
        color: a.color || '#9a3f2d'
      };
    });
    function compilePair(pair) {
      return [compileVal(pair[0], 'x'), compileVal(pair[1], 'x')];
    }
    const segments = (spec.segments || []).map(function (s) {
      return {
        spec: s,
        from: compilePair(s.from),
        to: compilePair(s.to),
        labelAt: s.labelAt ? compilePair(s.labelAt) : null,
        color: s.color || '#285586',
        arrow: !!s.arrow,
        dash: s.dash || false,
        width: s.width || 1.8
      };
    });
    const polygons = (spec.polygons || []).map(function (p) {
      return {
        spec: p,
        points: (p.points || []).map(compilePair),
        labelAt: p.labelAt ? compilePair(p.labelAt) : null,
        color: p.color || '#285586'
      };
    });
    const circles = (spec.circles || []).map(function (c) {
      return {
        spec: c,
        center: compilePair(c.center),
        r: typeof c.r === 'number' ? function () { return c.r; } : compileVal(c.r, 'x'),
        labelAt: c.labelAt ? compilePair(c.labelAt) : null,
        color: c.color || '#285586'
      };
    });
    const texts = (spec.texts || []).map(function (t) {
      return {
        spec: t,
        at: compilePair(t.at),
        color: t.color || '#3d4a4e'
      };
    });

    function evalEndpoint(v) {
      if (typeof v === 'string') {
        if (Object.prototype.hasOwnProperty.call(params, v)) return params[v];
        const n = parseFloat(v);
        return isFinite(n) ? n : 0;
      }
      return Number(v) || 0;
    }
    const initPoints = (spec.points || []).map(function (p) {
      if (typeof p.paramCurve === 'number' && paramCurves[p.paramCurve]) {
        const c = paramCurves[p.paramCurve];
        let t = typeof p.t === 'number' ? p.t : ((p.tParam && Object.prototype.hasOwnProperty.call(params, p.tParam)) ? params[p.tParam] : (c.t0 + c.t1) / 2);
        return { spec: p, x: 0, t: t };
      }
      return { spec: p, x: (typeof p.x === 'number' ? p.x : 0), t: 0 };
    });
    const points = initPoints.map(function (p) { return { spec: p.spec, x: p.x, t: p.t }; });

    function px(x) { return PAD.left + (x - xMin) / xSpan * plotW; }
    function py(y) { return PAD.top + (yMax - y) / ySpan * plotH; }
    function invX(pxv) { return xMin + (pxv - PAD.left) / plotW * xSpan; }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

    function pcOf(p) {
      if (typeof p.spec.paramCurve === 'number') return paramCurves[p.spec.paramCurve] || null;
      return null;
    }
    function pointT(p) {
      if (p.spec.tParam && Object.prototype.hasOwnProperty.call(params, p.spec.tParam)) return params[p.spec.tParam];
      return p.t;
    }
    function pointX(p) {
      const pc = pcOf(p);
      if (pc) { const t = pointT(p); return pc.fx(t, params); }
      if (p.spec.xParam && Object.prototype.hasOwnProperty.call(params, p.spec.xParam)) {
        return params[p.spec.xParam];
      }
      return p.x;
    }
    function pointY(p) {
      const pc = pcOf(p);
      if (pc) { const t = pointT(p); return pc.fy(t, params); }
      if (typeof p.spec.y === 'number') return p.spec.y;
      const c = curves[p.spec.curve || 0];
      if (!c) return null;
      return c.fn(pointX(p), params);
    }
    function pointColor(p) {
      const pc = pcOf(p);
      if (pc) return p.spec.color || pc.color;
      if (p.spec.color) return p.spec.color;
      const c = curves[p.spec.curve || 0];
      return c ? c.color : '#1e5c58';
    }
    function pointIsDraggable(p) { return p.spec.draggable !== false; }

    // static SVG skeleton
    const clipId = uid + '-clip';
    let staticParts = [];
    staticParts.push('<defs><clipPath id="' + clipId + '"><rect x="' + PAD.left + '" y="' + PAD.top + '" width="' + plotW + '" height="' + plotH + '"/></clipPath></defs>');
    staticParts.push('<rect x="' + PAD.left + '" y="' + PAD.top + '" width="' + plotW + '" height="' + plotH + '" fill="#fffdf8" stroke="#ddd4c4"/>');
    const gx = niceStep(xSpan, 8), gy = niceStep(ySpan, 6);
    let grid = '';
    for (let gxv = Math.ceil(xMin / gx) * gx; gxv <= xMax + 1e-9; gxv += gx) {
      const x = px(gxv);
      grid += '<line x1="' + x.toFixed(1) + '" y1="' + PAD.top + '" x2="' + x.toFixed(1) + '" y2="' + (PAD.top + plotH) + '" stroke="#ece5d8" stroke-width="1"/>';
    }
    for (let gyv = Math.ceil(yMin / gy) * gy; gyv <= yMax + 1e-9; gyv += gy) {
      const y = py(gyv);
      grid += '<line x1="' + PAD.left + '" y1="' + y.toFixed(1) + '" x2="' + (PAD.left + plotW) + '" y2="' + y.toFixed(1) + '" stroke="#ece5d8" stroke-width="1"/>';
    }
    staticParts.push('<g clip-path="url(#' + clipId + ')">' + grid + '</g>');
    let axes = '';
    if (yMin <= 0 && yMax >= 0) {
      const y0 = py(0);
      axes += '<line x1="' + PAD.left + '" y1="' + y0 + '" x2="' + (PAD.left + plotW) + '" y2="' + y0 + '" stroke="#8c908c" stroke-width="1.5"/>';
      axes += '<path d="M ' + (PAD.left + plotW) + ' ' + y0 + ' l -8 -3.5 v 7 z" fill="#8c908c"/>';
      axes += '<text x="' + (PAD.left + plotW - 4) + '" y="' + (y0 + 15) + '" text-anchor="end" font-size="11" fill="#6b7473">x</text>';
    }
    if (xMin <= 0 && xMax >= 0) {
      const x0 = px(0);
      axes += '<line x1="' + x0 + '" y1="' + PAD.top + '" x2="' + x0 + '" y2="' + (PAD.top + plotH) + '" stroke="#8c908c" stroke-width="1.5"/>';
      axes += '<path d="M ' + x0 + ' ' + PAD.top + ' l -3.5 8 h 7 z" fill="#8c908c"/>';
      axes += '<text x="' + (x0 - 10) + '" y="' + (PAD.top + 12) + '" text-anchor="end" font-size="11" fill="#6b7473">y</text>';
    }
    for (let tx = Math.ceil(xMin / gx) * gx; tx <= xMax + 1e-9; tx += gx) {
      if (Math.abs(tx) < 1e-9) continue;
      const x = px(tx);
      axes += '<line x1="' + x + '" y1="' + (PAD.top + plotH) + '" x2="' + x + '" y2="' + (PAD.top + plotH + 4) + '" stroke="#8c908c" stroke-width="1"/>';
      axes += '<text x="' + x + '" y="' + (PAD.top + plotH + 16) + '" text-anchor="middle" font-size="10" fill="#6b7473">' + fmt(tx) + '</text>';
    }
    for (let ty = Math.ceil(yMin / gy) * gy; ty <= yMax + 1e-9; ty += gy) {
      if (Math.abs(ty) < 1e-9) continue;
      const y = py(ty);
      axes += '<line x1="' + (PAD.left - 4) + '" y1="' + y + '" x2="' + PAD.left + '" y2="' + y + '" stroke="#8c908c" stroke-width="1"/>';
      axes += '<text x="' + (PAD.left - 7) + '" y="' + (y + 3.5) + '" text-anchor="end" font-size="10" fill="#6b7473">' + fmt(ty) + '</text>';
    }
    staticParts.push('<g>' + axes + '</g>');

    const interactiveHint = paramSpecs.length ? '拖动图中的圆点或下方滑块' : '拖动图中的圆点';
    container.innerHTML =
      '<div class="ig-card">' +
        '<div class="ig-head"><span class="ig-badge">可拖动交互图</span><span class="ig-sub">' + interactiveHint + '</span></div>' +
        '<div class="ig-canvas-wrap"><svg class="ig-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="交互图：' + esc(spec.caption || '') + '" xmlns="http://www.w3.org/2000/svg">' +
          staticParts.join('') +
          '<g class="ig-areas"></g><g class="ig-lines"></g><g class="ig-curves"></g><g class="ig-shapes"></g><g class="ig-points"></g><g class="ig-texts"></g>' +
        '</svg></div>' +
        '<div class="ig-controls"></div>' +
        '<div class="ig-readout"></div>' +
        '<div class="ig-legend"></div>' +
        (spec.caption ? '<p class="ig-caption">' + esc(spec.caption) + '</p>' : '') +
        '<div class="ig-hint">提示：' + (paramSpecs.length ? '拖动圆点或下方滑块' : '拖动图中的圆点') + '即可观察图像变化；本地 Obsidian 版为静态光滑 SVG 图。</div>' +
      '</div>';

    const svg = container.querySelector('.ig-svg');
    const areasG = container.querySelector('.ig-areas');
    const linesG = container.querySelector('.ig-lines');
    const curvesG = container.querySelector('.ig-curves');
    const shapesG = container.querySelector('.ig-shapes');
    const pointsG = container.querySelector('.ig-points');
    const textsG = container.querySelector('.ig-texts');
    const controlsEl = container.querySelector('.ig-controls');
    const readoutEl = container.querySelector('.ig-readout');
    const legendEl = container.querySelector('.ig-legend');

    // controls
    let controlsHtml = '';
    paramSpecs.forEach(function (p) {
      const id = uid + '-p-' + p.key;
      controlsHtml += '<label class="ig-param" for="' + id + '"><span class="ig-param-name">' + esc(p.label) + '</span>' +
        '<input type="range" id="' + id + '" data-param="' + esc(p.key) + '" min="' + p.min + '" max="' + p.max + '" step="' + (p.step || 0.1) + '" value="' + p.value + '">' +
        '<output class="ig-param-val" data-out="' + esc(p.key) + '">' + fmt(p.value) + '</output></label>';
    });
    controlsHtml += '<button type="button" class="btn ig-reset">重置</button>';
    controlsEl.innerHTML = controlsHtml;

    // legend
    let legendHtml = '';
    curves.forEach(function (c, i) {
      legendHtml += '<span class="ig-legend-item"><i style="background:' + c.color + '"></i>' + esc(c.spec.label || ('曲线' + (i + 1))) + '</span>';
    });
    paramCurves.forEach(function (c, i) {
      legendHtml += '<span class="ig-legend-item"><i style="background:' + c.color + '"></i>' + esc(c.spec.label || ('曲线' + (i + 1))) + '</span>';
    });
    areas.forEach(function (a) {
      legendHtml += '<span class="ig-legend-item"><i class="area" style="background:' + a.color + '"></i>' + esc((a.spec.label || 'S') + '（阴影面积）') + '</span>';
    });
    legendEl.innerHTML = legendHtml;

    function curvePath(c) {
      const n = 360;
      let d = '', pen = false, prevY = null;
      for (let i = 0; i < n; i++) {
        const x = xMin + xSpan * i / (n - 1);
        const y = c.fn(x, params);
        if (y === null) { pen = false; prevY = null; continue; }
        if (pen && prevY !== null && Math.abs(y - prevY) > ySpan * 1.8) {
          pen = false;
        }
        const X = px(x), Y = py(y);
        if (!pen) { d += 'M' + X.toFixed(1) + ' ' + Y.toFixed(1); pen = true; }
        else { d += 'L' + X.toFixed(1) + ' ' + Y.toFixed(1); }
        prevY = y;
      }
      return d;
    }
    function paramCurvePath(c) {
      const n = c.spec.samples || 480;
      let d = '', pen = false, prevX = null, prevY = null;
      for (let i = 0; i <= n; i++) {
        const t = c.t0 + (c.t1 - c.t0) * i / n;
        const x = c.fx(t, params), y = c.fy(t, params);
        if (x === null || y === null) { pen = false; prevX = null; prevY = null; continue; }
        if (pen && prevX !== null && (Math.abs(x - prevX) > xSpan * 2.5 || Math.abs(y - prevY) > ySpan * 2.5)) pen = false;
        const X = px(x), Y = py(y);
        if (!pen) { d += 'M' + X.toFixed(1) + ' ' + Y.toFixed(1); pen = true; }
        else { d += 'L' + X.toFixed(1) + ' ' + Y.toFixed(1); }
        prevX = x; prevY = y;
      }
      return d;
    }
    function areaGeometry(a) {
      let from = evalEndpoint(a.spec.from), to = evalEndpoint(a.spec.to);
      if (to < from) { const tmp = from; from = to; to = tmp; }
      from = clamp(from, xMin, xMax); to = clamp(to, xMin, xMax);
      if (to <= from) return null;
      const n = 480;
      const top = [], bot = [];
      let integral = 0, prevU = null, prevL = null;
      for (let i = 0; i <= n; i++) {
        const x = from + (to - from) * i / n;
        const u = a.upper(x, params), l = a.lower(x, params);
        const u2 = (u === null ? 0 : u), l2 = (l === null ? 0 : l);
        top.push([x, u2]); bot.push([x, l2]);
        if (i > 0) integral += ((u2 - l2) + (prevU - prevL)) * 0.5 * (to - from) / n;
        prevU = u2; prevL = l2;
      }
      let d = '';
      top.forEach(function (pt, i) { d += (i === 0 ? 'M' : 'L') + px(pt[0]).toFixed(1) + ' ' + py(pt[1]).toFixed(1); });
      for (let i = bot.length - 1; i >= 0; i--) d += 'L' + px(bot[i][0]).toFixed(1) + ' ' + py(bot[i][1]).toFixed(1);
      d += 'Z';
      return { d: d, value: integral, from: from, to: to };
    }
    function areaLabelPos(a, from, to) {
      const xm = (from + to) / 2;
      const u = a.upper(xm, params), l = a.lower(xm, params);
      const um = (u === null ? 0 : u), lm = (l === null ? 0 : l);
      return { x: px(xm), y: py((um + lm) / 2) };
    }
    function derivativeAt(c, x) {
      const h = Math.max(1e-4, xSpan * 1e-4);
      const a = c.fn(x - h, params), b = c.fn(x + h, params);
      if (a === null || b === null) return null;
      return (b - a) / (2 * h);
    }
    function evalPair(pair) {
      const x = pair[0](0, params), y = pair[1](0, params);
      if (x === null || y === null) return null;
      return { x: x, y: y };
    }
    function evalCircleR(c) {
      const r = c.r(0, params);
      return (r !== null && isFinite(r) && r > 0) ? r : null;
    }

    let dragging = null;
    let readoutValues = [];

    function update() {
      // areas
      let areaHtml = '';
      readoutValues = [];
      areas.forEach(function (a) {
        const g = areaGeometry(a);
        if (!g) return;
        areaHtml += '<path d="' + g.d + '" fill="' + a.color + '" fill-opacity="0.18" stroke="' + a.color + '" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="4 3"/>';
        const lp = areaLabelPos(a, g.from, g.to);
        areaHtml += '<text x="' + lp.x.toFixed(1) + '" y="' + (lp.y - 4).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="600" fill="' + a.color + '">' + esc((a.spec.label || 'S') + ' ≈ ' + fmt(g.value)) + '</text>';
        readoutValues.push({ kind: 'area', text: (a.spec.label || 'S') + ' = ' + fmt(g.value) });
      });
      areasG.innerHTML = areaHtml;

      // lines (vlines/hlines + segments)
      let lineHtml = '';
      (spec.vlines || []).forEach(function (l) {
        const x = px(l.x);
        lineHtml += '<line x1="' + x + '" y1="' + PAD.top + '" x2="' + x + '" y2="' + (PAD.top + plotH) + '" stroke="' + (l.color || '#9a3f2d') + '" stroke-width="1.4" stroke-dasharray="5 4"/>';
        lineHtml += '<text x="' + (x + 4) + '" y="' + (PAD.top + 14) + '" font-size="10.5" fill="' + (l.color || '#9a3f2d') + '">' + esc(l.label || ('x = ' + fmt(l.x))) + '</text>';
      });
      (spec.hlines || []).forEach(function (l) {
        const y = py(l.y);
        lineHtml += '<line x1="' + PAD.left + '" y1="' + y + '" x2="' + (PAD.left + plotW) + '" y2="' + y + '" stroke="' + (l.color || '#6b7473') + '" stroke-width="1.2" stroke-dasharray="6 4"/>';
        lineHtml += '<text x="' + (PAD.left + plotW - 6) + '" y="' + (y - 5) + '" text-anchor="end" font-size="10.5" fill="' + (l.color || '#6b7473') + '">' + esc(l.label || ('y = ' + fmt(l.y))) + '</text>';
      });
      segments.forEach(function (seg) {
        const a = evalPair(seg.from), b = evalPair(seg.to);
        if (!a || !b) return;
        const X1 = px(a.x), Y1 = py(a.y), X2 = px(b.x), Y2 = py(b.y);
        lineHtml += '<line x1="' + X1.toFixed(1) + '" y1="' + Y1.toFixed(1) + '" x2="' + X2.toFixed(1) + '" y2="' + Y2.toFixed(1) + '" stroke="' + seg.color + '" stroke-width="' + seg.width + '"' + (seg.dash ? ' stroke-dasharray="6 4"' : '') + ' clip-path="url(#' + clipId + ')" stroke-linecap="round"/>';
        if (seg.arrow) {
          const dx = X2 - X1, dy = Y2 - Y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
          const ux = dx / len, uy = dy / len, L = 10, Wd = 4.5;
          const ax = X2 - ux * L, ay = Y2 - uy * L;
          lineHtml += '<path d="M' + X2.toFixed(1) + ' ' + Y2.toFixed(1) + ' L' + (ax - uy * Wd).toFixed(1) + ' ' + (ay + ux * Wd).toFixed(1) + ' L' + (ax + uy * Wd).toFixed(1) + ' ' + (ay - ux * Wd).toFixed(1) + ' Z" fill="' + seg.color + '"/>';
        }
        if (seg.spec.label) {
          const lp = seg.labelAt ? evalPair(seg.labelAt) : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
          if (lp) lineHtml += '<text x="' + (px(lp.x) + 4).toFixed(1) + '" y="' + (py(lp.y) - 5).toFixed(1) + '" font-size="11" font-weight="600" fill="' + seg.color + '">' + esc(seg.spec.label) + '</text>';
        }
      });
      linesG.innerHTML = lineHtml;

      // curves
      let curveHtml = '';
      curves.forEach(function (c) {
        const d = curvePath(c);
        curveHtml += '<path d="' + d + '" fill="none" stroke="' + c.color + '" stroke-width="' + c.width + '"' +
          (c.dash ? ' stroke-dasharray="7 5"' : '') + ' stroke-linecap="round" stroke-linejoin="round" clip-path="url(#' + clipId + ')"/>';
      });
      paramCurves.forEach(function (c) {
        const d = paramCurvePath(c);
        curveHtml += '<path d="' + d + '" fill="none" stroke="' + c.color + '" stroke-width="' + c.width + '"' +
          (c.dash ? ' stroke-dasharray="7 5"' : '') + ' stroke-linecap="round" stroke-linejoin="round" clip-path="url(#' + clipId + ')"/>';
      });
      curvesG.innerHTML = curveHtml;

      // shapes (polygons + circles)
      let shapeHtml = '';
      polygons.forEach(function (poly) {
        const pts = [];
        for (let i = 0; i < poly.points.length; i++) {
          const q = evalPair(poly.points[i]);
          if (!q) return;
          pts.push(px(q.x).toFixed(1) + ',' + py(q.y).toFixed(1));
        }
        const c = poly.color;
        shapeHtml += '<polygon points="' + pts.join(' ') + '" fill="' + c + '" fill-opacity="' + (poly.spec.fillOpacity !== undefined ? poly.spec.fillOpacity : 0.15) + '" stroke="' + c + '" stroke-opacity="' + (poly.spec.strokeOpacity !== undefined ? poly.spec.strokeOpacity : 0.6) + '" stroke-width="' + (poly.spec.width || 1.5) + '"' + (poly.spec.dash ? ' stroke-dasharray="5 4"' : '') + ' clip-path="url(#' + clipId + ')"/>';
        if (poly.spec.label) {
          let lp = poly.labelAt ? evalPair(poly.labelAt) : null;
          if (!lp) {
            let sx = 0, sy = 0;
            for (let i = 0; i < poly.points.length; i++) { const q = evalPair(poly.points[i]); sx += q.x; sy += q.y; }
            lp = { x: sx / poly.points.length, y: sy / poly.points.length };
          }
          shapeHtml += '<text x="' + px(lp.x).toFixed(1) + '" y="' + py(lp.y).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="600" fill="' + c + '">' + esc(poly.spec.label) + '</text>';
        }
      });
      circles.forEach(function (circle) {
        const q = evalPair(circle.center);
        const r = evalCircleR(circle);
        if (!q || r === null) return;
        const rx = Math.abs(r) / xSpan * plotW, ry = Math.abs(r) / ySpan * plotH;
        const c = circle.color;
        shapeHtml += '<ellipse cx="' + px(q.x).toFixed(1) + '" cy="' + py(q.y).toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" fill="' + (circle.spec.fill ? c : 'none') + '" fill-opacity="' + (circle.spec.fillOpacity !== undefined ? circle.spec.fillOpacity : 0.15) + '" stroke="' + c + '" stroke-width="' + (circle.spec.width || 1.5) + '"' + (circle.spec.dash ? ' stroke-dasharray="5 4"' : '') + ' clip-path="url(#' + clipId + ')"/>';
        if (circle.spec.label) {
          const lp = circle.labelAt ? evalPair(circle.labelAt) : q;
          if (lp) shapeHtml += '<text x="' + px(lp.x).toFixed(1) + '" y="' + py(lp.y).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="600" fill="' + c + '">' + esc(circle.spec.label) + '</text>';
        }
      });
      shapesG.innerHTML = shapeHtml;

      // points
      let pointHtml = '';
      points.forEach(function (p) {
        const x = pointX(p), y = pointY(p);
        if (x === null || y === null || !isFinite(x) || !isFinite(y)) return;
        const X = px(x), Y = py(y);
        const pc = pcOf(p);
        const c = (!pc && typeof p.spec.curve !== 'undefined') ? curves[p.spec.curve] : null;
        const col = pointColor(p);
        const isDrag = pointIsDraggable(p);
        const selected = dragging && dragging.point === p;
        const label = p.spec.label || 'P';
        if (p.spec.tangent && c) {
          const k = derivativeAt(c, x);
          if (k !== null) {
            const xa = xMin, xb = xMax;
            const ya = y + k * (xa - x), yb = y + k * (xb - x);
            pointHtml += '<line x1="' + px(xa).toFixed(1) + '" y1="' + py(ya).toFixed(1) + '" x2="' + px(xb).toFixed(1) + '" y2="' + py(yb).toFixed(1) + '" stroke="#9a3f2d" stroke-width="1.4" stroke-dasharray="5 4" clip-path="url(#' + clipId + ')"/>';
            readoutValues.push({ kind: 'point', text: label + '(' + fmt(x) + ', ' + fmt(y) + ') 切线斜率 k = ' + fmt(k) });
          } else {
            readoutValues.push({ kind: 'point', text: label + '(' + fmt(x) + ', ' + fmt(y) + ')' });
          }
        } else {
          readoutValues.push({ kind: 'point', text: label + '(' + fmt(x) + ', ' + fmt(y) + ')' });
        }
        if (isDrag) {
          pointHtml += '<circle cx="' + X.toFixed(1) + '" cy="' + Y.toFixed(1) + '" r="' + (selected ? 10 : 8) + '" fill="' + col + '" fill-opacity="0.2" class="ig-hit"/>';
        }
        pointHtml += '<circle cx="' + X.toFixed(1) + '" cy="' + Y.toFixed(1) + '" r="' + (selected ? 6.5 : 5.5) + '" fill="' + (p.spec.hollow ? '#fffdf8' : col) + '" stroke="' + (p.spec.hollow ? col : '#fffdf8') + '" stroke-width="' + (p.spec.hollow ? 2 : 1.5) + '" class="ig-point' + (isDrag ? ' draggable' : '') + '"/>';
        let tx = X + 10, ty = Y - 9;
        if (tx > PAD.left + plotW - 30) tx = X - 10;
        pointHtml += '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="' + (tx > X + 2 ? 'start' : 'end') + '" font-size="11.5" font-weight="600" fill="' + col + '" class="ig-point-label">' + esc(label) + '</text>';
      });
      pointsG.innerHTML = pointHtml;

      // free texts
      let textHtml = '';
      texts.forEach(function (t) {
        const q = evalPair(t.at);
        if (!q) return;
        const anchor = t.spec.anchor || 'middle';
        const size = t.spec.size || 12;
        textHtml += '<text x="' + px(q.x).toFixed(1) + '" y="' + py(q.y).toFixed(1) + '" text-anchor="' + anchor + '" font-size="' + size + '" fill="' + t.color + '" dominant-baseline="middle">' + esc(t.spec.text) + '</text>';
      });
      textsG.innerHTML = textHtml;

      // readout
      let read = '';
      readoutValues.forEach(function (r) {
        read += '<span class="ig-readout-item' + (r.kind === 'area' ? ' area' : '') + '">' + esc(r.text) + '</span>';
      });
      readoutEl.innerHTML = read;

      // sync sliders
      paramSpecs.forEach(function (p) {
        const inp = controlsEl.querySelector('[data-param="' + p.key + '"]');
        const out = controlsEl.querySelector('[data-out="' + p.key + '"]');
        if (inp) inp.value = params[p.key];
        if (out) out.textContent = fmt(params[p.key]);
      });
    }

    // drag handling on SVG
    function eventToSvg(evt) {
      const rect = svg.getBoundingClientRect();
      const sx = W / rect.width, sy = H / rect.height;
      return { vx: (evt.clientX - rect.left) * sx, vy: (evt.clientY - rect.top) * sy };
    }
    function nearestPoint(vx, vy) {
      let best = null, bestD = 24 * 24;
      points.forEach(function (p) {
        if (!pointIsDraggable(p)) return;
        const x = pointX(p), y = pointY(p);
        if (x === null || y === null) return;
        const X = px(x), Y = py(y);
        const d = (X - vx) * (X - vx) + (Y - vy) * (Y - vy);
        if (d <= bestD) { bestD = d; best = p; }
      });
      return best;
    }
    function setDragX(p, worldX) {
      if (p.spec.xParam) {
        const ps = paramSpecs.find(function (q) { return q.key === p.spec.xParam; });
        if (!ps) return;
        let v = clamp(worldX, ps.min, ps.max);
        const step = ps.step || 0.1;
        v = Math.round(v / step) * step;
        v = clamp(v, ps.min, ps.max);
        params[ps.key] = v;
        p.x = v;
      } else {
        let lo = xMin, hi = xMax;
        if (typeof p.spec.min === 'number') lo = Math.max(lo, p.spec.min);
        if (typeof p.spec.max === 'number') hi = Math.min(hi, p.spec.max);
        p.x = clamp(worldX, lo, hi);
      }
    }
    function setDragParamCurve(p, vx, vy) {
      const pc = pcOf(p);
      if (!pc) return;
      const N = 260;
      let bestT = pointT(p), bestD = Infinity;
      for (let i = 0; i <= N; i++) {
        const t = pc.t0 + (pc.t1 - pc.t0) * i / N;
        const x = pc.fx(t, params), y = pc.fy(t, params);
        if (x === null || y === null) continue;
        const dx = px(x) - vx, dy = py(y) - vy;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; bestT = t; }
      }
      let lo = pc.t0, hi = pc.t1;
      if (typeof p.spec.min === 'number') lo = Math.max(lo, p.spec.min);
      if (typeof p.spec.max === 'number') hi = Math.min(hi, p.spec.max);
      let t = clamp(bestT, lo, hi);
      if (p.spec.tParam) {
        const ps = paramSpecs.find(function (q) { return q.key === p.spec.tParam; });
        if (!ps) return;
        let v = clamp(t, ps.min, ps.max);
        const step = ps.step || 0.1;
        v = Math.round(v / step) * step;
        v = clamp(v, ps.min, ps.max);
        params[ps.key] = v;
        p.t = v;
      } else {
        p.t = t;
      }
    }
    function setDrag(p, vx, vy) {
      if (pcOf(p)) setDragParamCurve(p, vx, vy);
      else setDragX(p, invX(vx));
    }
    function onDown(e) {
      if (e.button !== undefined && e.button !== 0) return;
      const pt = eventToSvg(e);
      const target = nearestPoint(pt.vx, pt.vy);
      if (!target) return;
      dragging = { point: target, pointerId: e.pointerId };
      setDrag(target, pt.vx, pt.vy);
      update();
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    }
    function onMove(e) {
      if (!dragging) return;
      const pt = eventToSvg(e);
      setDrag(dragging.point, pt.vx, pt.vy);
      update();
      e.preventDefault();
    }
    function onUp(e) {
      if (!dragging) return;
      dragging = null;
      try { svg.releasePointerCapture(e.pointerId); } catch (err) {}
      update();
    }
    svg.addEventListener('pointerdown', onDown);
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerup', onUp);
    svg.addEventListener('pointercancel', onUp);
    svg.addEventListener('pointerleave', function (e) { if (dragging) onUp(e); });
    svg.style.touchAction = 'none';

    controlsEl.addEventListener('input', function (e) {
      const t = e.target;
      if (!t || !t.dataset || !t.dataset.param) return;
      const key = t.dataset.param;
      params[key] = parseFloat(t.value);
      points.forEach(function (p) {
        if (p.spec.xParam === key) p.x = params[key];
        if (p.spec.tParam === key) p.t = params[key];
      });
      update();
    });
    controlsEl.addEventListener('click', function (e) {
      if (e.target.closest('.ig-reset')) {
        paramSpecs.forEach(function (p) { params[p.key] = defaults[p.key]; });
        points.forEach(function (p, i) { p.x = initPoints[i].x; p.t = initPoints[i].t; });
        update();
      }
    });

    update();
    return function cleanup() {
      svg.removeEventListener('pointerdown', onDown);
      svg.removeEventListener('pointermove', onMove);
      svg.removeEventListener('pointerup', onUp);
      svg.removeEventListener('pointercancel', onUp);
      dragging = null;
    };
  }

  window.GAOSHU_INTERACTIVE = { mount: mount };
})();
