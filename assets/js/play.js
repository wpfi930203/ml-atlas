/* ============================================================
   模型游乐场：10 个可以直接在浏览器里运行、调参、看效果的模型
   全部为纯 JavaScript 手写实现（无依赖、离线可用）。
   用法：Playground.mount(容器元素, 模型key, {compact:true})
   ============================================================ */
(function () {
  "use strict";

  var PAL = {
    bg: "#101a24", grid: "rgba(255,255,255,.07)", axis: "#3b4f62",
    text: "#8fa0b1", bright: "#e8eef4", clay: "#e07a52",
    teal: "#4fb3a5", gold: "#e0b25a", blue: "#7fa8d0", dim: "#5d7385"
  };
  var FONT = "11px 'Cascadia Code', Consolas, monospace";
  var KOLORS = ["#4fb3a5", "#e07a52", "#e0b25a", "#7fa8d0", "#b58ac9", "#7fc97f", "#d95f81", "#8aa6c8"];

  /* ---------------- 基础工具 ---------------- */
  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () {
      s = ((s * 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function gaussOf(r) {
    return function () {
      var u = 0, v = 0;
      while (!u) u = r();
      while (!v) v = r();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
  }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function fmt(v, d) {
    if (!Number.isFinite(v)) return "—";
    d = d === undefined ? 3 : d;
    return v.toFixed(d);
  }
  function pct(v) { return Number.isFinite(v) ? (v * 100).toFixed(1) + "%" : "—"; }
  function mean(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return a.length ? s / a.length : 0; }
  function shuffle(arr, r) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function fit(cv) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = cv.getBoundingClientRect();
    var w = Math.max(rect.width, 10), h = Math.max(rect.height, 10);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    var ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = PAL.bg;
    ctx.fillRect(0, 0, w, h);
    return { ctx: ctx, w: w, h: h };
  }
  function hexRGB(hex) {
    return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
  }
  function mixColor(h1, h2, t, alpha) {
    var a = hexRGB(h1), b = hexRGB(h2);
    var r = Math.round(a[0] + (b[0] - a[0]) * t);
    var g = Math.round(a[1] + (b[1] - a[1]) * t);
    var bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return "rgba(" + r + "," + g + "," + bl + "," + alpha + ")";
  }
  function mixRGB(c1, c2, t, alpha) {
    var r = Math.round(c1[0] + (c2[0] - c1[0]) * t);
    var g = Math.round(c1[1] + (c2[1] - c1[1]) * t);
    var b = Math.round(c1[2] + (c1[2] - c1[2]) * t);
    return "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
  }

  /* ---------------- 数据集 ---------------- */
  var DS_LABEL = {
    blobs: "双团块", moons: "双月牙", circles: "同心圆", xor: "异或方块",
    spiral: "双螺旋", scaled: "量纲悬殊", wave: "正弦波", slope: "线性趋势",
    steps: "台阶函数", cluster3: "三簇客户", long: "拉长簇"
  };

  function genRaw(name, noise, seed) {
    var r = rng(seed), g = gaussOf(r), pts = [], y = [], truth = null, view = null, i, t, x, yy;
    noise = noise === undefined ? 0.15 : noise;
    if (name === "blobs") {
      var sp = 0.55 + noise * 1.7;
      for (i = 0; i < 220; i++) {
        var cls = i % 2;
        var cx = cls ? 1.2 : -1.2, cy = cls ? 0.9 : -0.9;
        pts.push([cx + g() * sp, cy + g() * sp]); y.push(cls);
      }
      view = { x0: -3, x1: 3, y0: -3, y1: 3 };
    } else if (name === "moons") {
      for (i = 0; i < 220; i++) {
        cls = i % 2; t = (i / 220) * Math.PI;
        if (cls) { x = Math.cos(t) * 1.5 - 0.6; yy = Math.sin(t) * 1.5 - 0.75; }
        else { x = 0.6 - Math.cos(t) * 1.5; yy = 0.75 - Math.sin(t) * 1.5; }
        pts.push([x + g() * noise, yy + g() * noise]); y.push(cls);
      }
      view = { x0: -3, x1: 3, y0: -3, y1: 3 };
    } else if (name === "circles") {
      for (i = 0; i < 220; i++) {
        cls = i % 2; t = r() * 2 * Math.PI;
        var rad = cls ? 1.6 + g() * 0.12 : 0.6 + g() * 0.10;
        pts.push([Math.cos(t) * rad + g() * noise, Math.sin(t) * rad + g() * noise]); y.push(cls);
      }
      view = { x0: -3, x1: 3, y0: -3, y1: 3 };
    } else if (name === "xor") {
      var s2 = 0.45 + noise * 1.3;
      for (i = 0; i < 220; i++) {
        var sx = r() < 0.5 ? -1 : 1, sy = r() < 0.5 ? -1 : 1;
        pts.push([sx * 1.3 + g() * s2, sy * 1.3 + g() * s2]);
        y.push(sx * sy > 0 ? 1 : 0);
      }
      view = { x0: -3, x1: 3, y0: -3, y1: 3 };
    } else if (name === "spiral") {
      var N = 130;
      for (cls = 0; cls < 2; cls++) {
        for (i = 0; i < N; i++) {
          t = 1.25 * Math.PI * (i / N) + cls * Math.PI;
          var rr = 0.35 + 1.9 * (i / N);
          pts.push([rr * Math.cos(t) + g() * noise * 1.4, rr * Math.sin(t) + g() * noise * 1.4]);
          y.push(cls);
        }
      }
      view = { x0: -3, x1: 3, y0: -3, y1: 3 };
    } else if (name === "scaled") {
      sp = 0.5 + noise * 1.5;
      for (i = 0; i < 220; i++) {
        cls = i % 2;
        cx = cls ? 1.2 : -1.2; cy = cls ? 3.5 : -3.5;
        pts.push([cx + g() * sp, cy + g() * sp * 1.2]); y.push(cls);
      }
      view = { x0: -3, x1: 3, y0: -11, y1: 11 };
    } else if (name === "wave") {
      truth = function (x) { return Math.sin(1.6 * x) * 0.9; };
      for (i = 0; i < 90; i++) {
        x = -3 + 6 * ((i + 0.5) / 90) + (r() - 0.5) * 0.06;
        pts.push([x, truth(x) + g() * noise]); y.push(0);
      }
      view = { x0: -3.2, x1: 3.2, y0: -2.2, y1: 2.2 };
    } else if (name === "slope") {
      truth = function (x) { return 0.5 * x + 1.0; };
      for (i = 0; i < 90; i++) {
        x = -3 + 6 * ((i + 0.5) / 90);
        pts.push([x, truth(x) + g() * noise]); y.push(0);
      }
      view = { x0: -3.2, x1: 3.2, y0: -2.2, y1: 2.2 };
    } else if (name === "steps") {
      truth = function (x) { return x < -1.2 ? -0.8 : (x < 1.0 ? 0.15 : 1.0); };
      for (i = 0; i < 90; i++) {
        x = -3 + 6 * ((i + 0.5) / 90);
        pts.push([x, truth(x) + g() * noise]); y.push(0);
      }
      view = { x0: -3.2, x1: 3.2, y0: -2.2, y1: 2.2 };
    } else if (name === "cluster3") {
      var centers = [[-1.8, -0.8], [1.7, -1.1], [0.2, 1.5]];
      var angs = [0.6, -0.5, 1.1];
      for (i = 0; i < 210; i++) {
        var c = i % 3, ca = Math.cos(angs[c]), sa = Math.sin(angs[c]);
        var dx = g() * 0.5 * 1.9, dy = g() * 0.5 * 0.7;
        pts.push([centers[c][0] + ca * dx - sa * dy, centers[c][1] + sa * dx + ca * dy]);
        y.push(c);
      }
      view = { x0: -3.4, x1: 3.4, y0: -3, y1: 3 };
    } else { /* long */
      var dir = [Math.cos(0.7), Math.sin(0.7)], per = [-Math.sin(0.7), Math.cos(0.7)];
      for (i = 0; i < 150; i++) {
        var grp = i % 3;
        var along = -2.2 + grp * 2.2 + g() * 0.30;
        var off = g() * 0.28;
        pts.push([dir[0] * along + per[0] * off, dir[1] * along + per[1] * off]);
        y.push(grp);
      }
      view = { x0: -3.4, x1: 3.4, y0: -3.2, y1: 3.2 };
    }
    return { pts: pts, y: y, truth: truth, view: view };
  }

  function makeCls(name, noise, seed) {
    var raw = genRaw(name, noise, seed);
    var idx = shuffle(raw.pts.map(function (_, i) { return i; }), rng(42));
    var nTr = Math.floor(idx.length * 0.7);
    var tr = { X: [], y: [] }, te = { X: [], y: [] };
    idx.forEach(function (k, pos) {
      var tgt = pos < nTr ? tr : te;
      tgt.X.push(raw.pts[k]); tgt.y.push(raw.y[k]);
    });
    return { kind: "cls2", train: tr, test: te, view: raw.view };
  }
  function makeReg(name, noise, seed, nTrain) {
    var raw = genRaw(name, noise, seed);
    var idx = shuffle(raw.pts.map(function (_, i) { return i; }), rng(42));
    nTrain = clamp(nTrain || 16, 4, Math.max(4, Math.floor(idx.length * 0.6)));
    var tr = [], te = [];
    idx.forEach(function (k, pos) {
      var p = { x: raw.pts[k][0], y: raw.pts[k][1] };
      if (pos < nTrain) tr.push(p); else te.push(p);
    });
    return { kind: "reg1", train: tr, test: te, view: raw.view, truth: raw.truth };
  }
  function makeClu(name, noise, seed) {
    var raw = genRaw(name, noise, seed);
    return { kind: "clu2", pts: raw.pts, grp: raw.y, view: raw.view };
  }

  /* ---------------- 通用指标 ---------------- */
  function clsEval(proba, ds, thr) {
    thr = thr === undefined ? 0.5 : thr;
    var out = {};
    ["train", "test"].forEach(function (part) {
      var d = ds[part], tp = 0, fp = 0, fn = 0, tn = 0, correct = 0, n = d.X.length;
      var scores = [], labels = [];
      for (var i = 0; i < n; i++) {
        var p = proba(d.X[i]);
        var y = d.y[i];
        var pred = p >= thr ? 1 : 0;
        if (pred === y) correct++;
        if (pred === 1 && y === 1) tp++;
        else if (pred === 1 && y === 0) fp++;
        else if (pred === 0 && y === 1) fn++;
        else tn++;
        scores.push(p); labels.push(y);
      }
      var prec = (tp + fp) ? tp / (tp + fp) : NaN;
      var rec = (tp + fn) ? tp / (tp + fn) : NaN;
      out[part] = {
        acc: n ? correct / n : NaN,
        prec: prec, rec: rec,
        f1: (prec + rec) > 0 && Number.isFinite(prec) ? 2 * prec * rec / (prec + rec) : NaN,
        auc: auc(scores, labels)
      };
    });
    return out;
  }
  function auc(scores, labels) {
    var pos = 0, neg = 0;
    var idx = scores.map(function (s, i) { return i; })
      .sort(function (a, b) { return scores[a] - scores[b]; });   // 升序：分数越高名次越大
    var ranks = new Array(scores.length);
    var i = 0, rsum = 0;
    while (i < idx.length) {
      var j = i;
      while (j + 1 < idx.length && scores[idx[j + 1]] === scores[idx[i]]) j++;
      var rk = (i + j) / 2 + 1;
      for (var k = i; k <= j; k++) ranks[idx[k]] = rk;
      i = j + 1;
    }
    for (i = 0; i < scores.length; i++) {
      if (labels[i] === 1) { pos++; rsum += ranks[i]; } else neg++;
    }
    if (!pos || !neg) return NaN;
    return (rsum - pos * (pos + 1) / 2) / (pos * neg);
  }
  function mseReg(predFn, pts) {
    var s = 0;
    for (var i = 0; i < pts.length; i++) {
      var e = predFn(pts[i].x) - pts[i].y;
      s += e * e;
    }
    return pts.length ? s / pts.length : NaN;
  }
  function r2(predFn, pts) {
    var ym = mean(pts.map(function (p) { return p.y; }));
    var sse = 0, sst = 0;
    for (var i = 0; i < pts.length; i++) {
      var e = predFn(pts[i].x) - pts[i].y;
      sse += e * e; sst += (pts[i].y - ym) * (pts[i].y - ym);
    }
    return sst ? 1 - sse / sst : NaN;
  }
  function silhouette(X, lab) {
    var n = X.length, total = 0, cnt = 0, i, j;
    var groups = {};
    for (i = 0; i < n; i++) groups[lab[i]] = (groups[lab[i]] || 0) + 1;
    for (i = 0; i < n; i++) {
      if (n > 160 && i % 2) continue; // 采样，保持流畅
      var same = 0, sameN = 0, other = {};
      for (j = 0; j < n; j++) {
        if (i === j) continue;
        var dx = X[i][0] - X[j][0], dy = X[i][1] - X[j][1];
        var d = Math.sqrt(dx * dx + dy * dy);
        if (lab[j] === lab[i]) { same += d; sameN++; }
        else {
          if (!other[lab[j]]) other[lab[j]] = { s: 0, n: 0 };
          other[lab[j]].s += d; other[lab[j]].n++;
        }
      }
      var a = sameN ? same / sameN : 0;
      var bMin = Infinity;
      for (var k in other) { bMin = Math.min(bMin, other[k].s / other[k].n); }
      if (!sameN || !Number.isFinite(bMin)) continue;
      var m = Math.max(a, bMin) || 1;
      total += (bMin - a) / m; cnt++;
    }
    return cnt ? total / cnt : NaN;
  }

  /* ---------------- 决策树（分类 / 回归） ---------------- */
  function gini2(p, n) { var q = n ? p / n : 0; return 2 * q * (1 - q); }
  function growTree(X, y, opt) {
    var maxDepth = opt.maxDepth, minLeaf = opt.minLeaf, rnd = opt.rnd || Math.random;
    var maxFeat = opt.maxFeat === undefined ? 2 : opt.maxFeat;
    function build(idxs, depth) {
      var s = 0;
      for (var i = 0; i < idxs.length; i++) s += y[idxs[i]];
      var p = idxs.length ? s / idxs.length : 0;
      if (depth >= maxDepth || idxs.length < minLeaf * 2 || p < 1e-4 || p > 1 - 1e-4) {
        return { leaf: true, p: p, n: idxs.length };
      }
      var feats = [0, 1];
      if (maxFeat === 1) feats = [rnd() < 0.5 ? 0 : 1];
      var best = null;
      for (var fi = 0; fi < feats.length; fi++) {
        var f = feats[fi];
        var vals = idxs.map(function (i) { return X[i][f]; }).sort(function (a, b) { return a - b; });
        var cand = [];
        for (i = 1; i < vals.length; i++) if (vals[i] > vals[i - 1]) cand.push((vals[i] + vals[i - 1]) / 2);
        var step = Math.max(1, Math.floor(cand.length / 22));
        for (var ci = 0; ci < cand.length; ci += step) {
          var t = cand[ci];
          var Lp = 0, Ln = 0, Rp = 0, Rn = 0;
          for (i = 0; i < idxs.length; i++) {
            var k = idxs[i];
            if (X[k][f] <= t) { Ln++; if (y[k] > 0.5) Lp++; }
            else { Rn++; if (y[k] > 0.5) Rp++; }
          }
          if (Ln < minLeaf || Rn < minLeaf) continue;
          var g = (Ln * gini2(Lp, Ln) + Rn * gini2(Rp, Rn)) / idxs.length;
          if (!best || g < best.g) best = { g: g, f: f, t: t };
        }
      }
      if (!best) return { leaf: true, p: p, n: idxs.length };
      var L = [], R = [];
      for (i = 0; i < idxs.length; i++) {
        var k2 = idxs[i];
        if (X[k2][best.f] <= best.t) L.push(k2); else R.push(k2);
      }
      return { leaf: false, f: best.f, t: best.t, p: p, n: idxs.length, L: build(L, depth + 1), R: build(R, depth + 1) };
    }
    var all = [];
    for (var i = 0; i < X.length; i++) all.push(i);
    return build(all, 0);
  }
  function treeProba(node, x) {
    while (!node.leaf) node = x[node.f] <= node.t ? node.L : node.R;
    return node.p;
  }
  function treeRules(node, feats) {
    var out = [];
    (function walk(n, path) {
      if (out.length >= 3) return;
      if (n.leaf) {
        if (n.n >= 8 && (n.p >= 0.75 || n.p <= 0.25)) {
          out.push((path.length ? path.join("，") : "全部样本") + " → 正例占 " + Math.round(n.p * 100) + "%（" + n.n + " 个点）");
        }
        return;
      }
      walk(n.L, path.concat(feats[n.f] + " ≤ " + n.t.toFixed(2)));
      walk(n.R, path.concat(feats[n.f] + " > " + n.t.toFixed(2)));
    })(node, []);
    return out;
  }
  function growReg(xs, ys, depth, minLeaf) {
    minLeaf = minLeaf || 5;
    function build(idxs, d) {
      var s = 0, i;
      for (i = 0; i < idxs.length; i++) s += ys[idxs[i]];
      var m = idxs.length ? s / idxs.length : 0;
      if (d >= depth || idxs.length < minLeaf * 2) return { leaf: true, v: m };
      var vals = idxs.map(function (i) { return xs[i]; }).sort(function (a, b) { return a - b; });
      var cand = [];
      for (i = minLeaf; i < vals.length - minLeaf; i++) if (vals[i] > vals[i - 1]) cand.push((vals[i] + vals[i - 1]) / 2);
      var step = Math.max(1, Math.floor(cand.length / 20));
      var best = null;
      for (var ci = 0; ci < cand.length; ci += step) {
        var t = cand[ci];
        var Ls = 0, Ls2 = 0, Ln = 0, Rs = 0, Rs2 = 0, Rn = 0;
        for (i = 0; i < idxs.length; i++) {
          var k = idxs[i], v = ys[k];
          if (xs[k] <= t) { Ls += v; Ls2 += v * v; Ln++; }
          else { Rs += v; Rs2 += v * v; Rn++; }
        }
        if (Ln < minLeaf || Rn < minLeaf) continue;
        var Lm = Ls / Ln, Rm = Rs / Rn;
        var cost = (Ls2 - Ln * Lm * Lm) + (Rs2 - Rn * Rm * Rm);
        if (!best || cost < best.cost) best = { cost: cost, t: t };
      }
      if (!best) return { leaf: true, v: m };
      var L = [], R = [];
      for (i = 0; i < idxs.length; i++) {
        var k2 = idxs[i];
        if (xs[k2] <= best.t) L.push(k2); else R.push(k2);
      }
      return { leaf: false, t: best.t, v: m, L: build(L, d + 1), R: build(R, d + 1) };
    }
    var all = [];
    for (var i = 0; i < xs.length; i++) all.push(i);
    return build(all, 0);
  }
  function regPred(node, x) {
    while (!node.leaf) node = x <= node.t ? node.L : node.R;
    return node.v;
  }

  /* ---------------- 绘图助手 ---------------- */
  function ax2(view, w, h, pad) {
    pad = pad || { l: 34, r: 14, t: 14, b: 26 };
    var X = function (x) { return pad.l + (x - view.x0) / (view.x1 - view.x0) * (w - pad.l - pad.r); };
    var Y = function (y) { return h - pad.b - (y - view.y0) / (view.y1 - view.y0) * (h - pad.t - pad.b); };
    return { X: X, Y: Y, pad: pad };
  }
  function grid2(ctx, w, h, view, A) {
    ctx.strokeStyle = PAL.grid; ctx.lineWidth = 1;
    ctx.font = FONT; ctx.fillStyle = PAL.text;
    for (var i = 0; i <= 6; i++) {
      var xv = view.x0 + (view.x1 - view.x0) * i / 6;
      var xx = A.X(xv);
      ctx.beginPath(); ctx.moveTo(xx, A.pad.t); ctx.lineTo(xx, h - A.pad.b); ctx.stroke();
      ctx.textAlign = "center"; ctx.fillText(xv.toFixed(1), xx, h - A.pad.b + 14);
    }
    for (i = 0; i <= 6; i++) {
      var yv = view.y0 + (view.y1 - view.y0) * i / 6;
      var yy = A.Y(yv);
      ctx.beginPath(); ctx.moveTo(A.pad.l, yy); ctx.lineTo(w - A.pad.r, yy); ctx.stroke();
      ctx.textAlign = "right"; ctx.fillText(yv.toFixed(1), A.pad.l - 6, yy + 4);
    }
  }
  function heatCls(ctx, w, h, view, A, fn, cell, contours) {
    cell = cell || 6;
    var TEAL = hexRGB("#4fb3a5"), CLAY = hexRGB("#e07a52");
    var pxAt = function (gx) { return view.x0 + (gx - A.pad.l) / (w - A.pad.l - A.pad.r) * (view.x1 - view.x0); };
    var pyAt = function (gy) { return view.y1 - (gy - A.pad.t) / (h - A.pad.t - A.pad.b) * (view.y1 - view.y0); };
    var at = function (gx, gy) { return fn([pxAt(gx), pyAt(gy)]); };
    for (var gx = A.pad.l; gx < w - A.pad.r; gx += cell) {
      for (var gy = A.pad.t; gy < h - A.pad.b; gy += cell) {
        var p = at(gx + cell / 2, gy + cell / 2);
        if (!Number.isFinite(p)) continue;
        ctx.fillStyle = mixRGB(TEAL, CLAY, clamp(p, 0, 1), 0.32);
        ctx.fillRect(gx, gy, cell, cell);
      }
    }
    // 等值线：逐行扫描 + 二分找交叉点，画成细虚线（比整片高亮干净）
    if (contours) {
      for (var ci = 0; ci < contours.length; ci++) {
        var c = contours[ci];
        ctx.strokeStyle = c.color;
        ctx.lineWidth = c.width || 1.4;
        ctx.beginPath();
        for (var row = A.pad.t + 1; row < h - A.pad.b; row += 4) {
          var yv = pyAt(row);
          var prev = at(A.pad.l, row) - c.v;
          for (var col = A.pad.l + 4; col <= w - A.pad.r; col += 4) {
            var cur = at(col, row) - c.v;
            if (prev === 0 || (prev < 0) !== (cur < 0)) {
              var lo = col - 4, hi = col;
              for (var k = 0; k < 5; k++) {
                var mid = (lo + hi) / 2;
                if ((at(mid, row) - c.v < 0) === (prev < 0)) lo = mid; else hi = mid;
              }
              var bx = (lo + hi) / 2;
              ctx.moveTo(bx, row);
              ctx.lineTo(bx + 1.6, row);
            }
            prev = cur;
          }
        }
        ctx.stroke();
      }
    }
  }
  function ptsCls(ctx, ds, A, showTest) {
    var draw = function (d, isTest) {
      for (var i = 0; i < d.X.length; i++) {
        var x = A.X(d.X[i][0]), y = A.Y(d.X[i][1]);
        ctx.beginPath();
        ctx.arc(x, y, isTest ? 3 : 4, 0, Math.PI * 2);
        ctx.fillStyle = d.y[i] > 0.5 ? PAL.clay : PAL.teal;
        ctx.fill();
        if (isTest) { ctx.strokeStyle = PAL.bright; ctx.lineWidth = 1.1; ctx.stroke(); }
      }
    };
    draw(ds.train, false);
    if (showTest !== false) draw(ds.test, true);
  }
  function heatK(ctx, w, h, view, A, assign, k, cell) {
    cell = cell || 8;
    var KMAX = 8;
    for (var gx = A.pad.l; gx < w - A.pad.r; gx += cell) {
      for (var gy = A.pad.t; gy < h - A.pad.b; gy += cell) {
        var px = view.x0 + (gx - A.pad.l) / (w - A.pad.l - A.pad.r) * (view.x1 - view.x0);
        var py = view.y1 - (gy - A.pad.t) / (h - A.pad.t - A.pad.b) * (view.y1 - view.y0);
        var c = assign(px, py);
        if (c < 0) continue;
        ctx.fillStyle = "rgba(" + hexRGB(KOLORS[c % KOLORS.length]).join(",") + ",.16)";
        ctx.fillRect(gx, gy, cell, cell);
      }
    }
  }
  function insetLine(ctx, w, h, data, opt) {
    opt = opt || {};
    var iw = opt.w || 148, ih = opt.h || 58;
    var x0 = w - iw - 12, y0 = 12;
    ctx.fillStyle = "rgba(6,10,15,.72)";
    ctx.strokeStyle = "rgba(255,255,255,.14)";
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0, y0, iw, ih, 6) : ctx.rect(x0, y0, iw, ih);
    ctx.fill(); ctx.stroke();
    var vals = data.filter(Number.isFinite);
    if (!vals.length) return;
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    if (hi - lo < 1e-9) { hi = lo + 1e-9; }
    ctx.strokeStyle = opt.color || PAL.teal; ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (var i = 0; i < data.length; i++) {
      var v = data[i];
      if (!Number.isFinite(v)) continue;
      var px = x0 + 6 + (i / Math.max(1, data.length - 1)) * (iw - 12);
      var py = y0 + ih - 6 - (v - lo) / (hi - lo) * (ih - 12);
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.fillStyle = PAL.text; ctx.font = FONT; ctx.textAlign = "left";
    ctx.fillText(opt.label || "", x0 + 8, y0 + 13);
    if (opt.marker !== undefined && Number.isFinite(opt.marker) && opt.marker >= 0 && opt.marker < data.length) {
      var mx = x0 + 6 + (opt.marker / Math.max(1, data.length - 1)) * (iw - 12);
      ctx.strokeStyle = PAL.gold; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(mx, y0 + 4); ctx.lineTo(mx, y0 + ih - 4); ctx.stroke();
    }
  }
  function insetBars(ctx, w, h, bars, opt) {
    opt = opt || {};
    var iw = opt.w || 150, ih = opt.h || 62;
    var x0 = w - iw - 12, y0 = 12;
    ctx.fillStyle = "rgba(6,10,15,.72)";
    ctx.strokeStyle = "rgba(255,255,255,.14)";
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0, y0, iw, ih, 6) : ctx.rect(x0, y0, iw, ih);
    ctx.fill(); ctx.stroke();
    var max = Math.max.apply(null, bars.map(function (b) { return b.v; }));
    var bw = (iw - 20) / bars.length;
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      var bh = (b.v / (max || 1)) * (ih - 26);
      ctx.fillStyle = b.color || PAL.teal;
      ctx.fillRect(x0 + 10 + i * bw + bw * 0.15, y0 + ih - 8 - bh, bw * 0.7, bh);
      ctx.fillStyle = PAL.text; ctx.font = FONT; ctx.textAlign = "center";
      ctx.fillText(b.label, x0 + 10 + i * bw + bw * 0.5, y0 + ih - 4);
    }
    ctx.fillStyle = PAL.text; ctx.textAlign = "left";
    ctx.fillText(opt.label || "", x0 + 8, y0 + 13);
  }
  function regAxes(ctx, w, h, view, A) {
    ctx.strokeStyle = PAL.grid; ctx.lineWidth = 1;
    ctx.font = FONT; ctx.fillStyle = PAL.text;
    for (var i = 0; i <= 6; i++) {
      var xv = view.x0 + (view.x1 - view.x0) * i / 6;
      var xx = A.X(xv);
      ctx.beginPath(); ctx.moveTo(xx, A.pad.t); ctx.lineTo(xx, h - A.pad.b); ctx.stroke();
      ctx.textAlign = "center"; ctx.fillText(xv.toFixed(1), xx, h - A.pad.b + 14);
    }
    for (i = 0; i <= 6; i++) {
      var yv = view.y0 + (view.y1 - view.y0) * i / 6;
      var yy = A.Y(yv);
      ctx.beginPath(); ctx.moveTo(A.pad.l, yy); ctx.lineTo(w - A.pad.r, yy); ctx.stroke();
      ctx.textAlign = "right"; ctx.fillText(yv.toFixed(1), A.pad.l - 6, yy + 4);
    }
  }
  function regPts(ctx, ds, A, mode) {
    var draw = function (pts, isTest) {
      for (var i = 0; i < pts.length; i++) {
        ctx.beginPath();
        ctx.arc(A.X(pts[i].x), A.Y(pts[i].y), isTest ? 3 : 3.6, 0, Math.PI * 2);
        if (isTest) {
          ctx.strokeStyle = mode === "resid" ? PAL.dim : PAL.bright;
          ctx.lineWidth = 1.1; ctx.stroke();
        } else {
          ctx.fillStyle = PAL.clay; ctx.fill();
        }
      }
    };
    draw(ds.train, false);
    draw(ds.test, true);
  }
  function truthCurve(ctx, ds, A, w) {
    if (!ds.truth) return;
    ctx.strokeStyle = "rgba(224,178,90,.75)"; ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    for (var i = 0; i <= 80; i++) {
      var x = ds.view.x0 + (ds.view.x1 - ds.view.x0) * i / 80;
      var y = ds.truth(x);
      var px = A.X(x), py = A.Y(y);
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function legend(ctx, w, h, items) {
    ctx.font = FONT_SANS_LIKE();
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(16,26,36,.9)";
    ctx.fillRect(0, h - 24, w, 24);
    var x = 14, y = h - 8;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.dot) {
        ctx.beginPath(); ctx.arc(x + 4, y - 4, 4, 0, Math.PI * 2);
        ctx.fillStyle = it.color; ctx.fill();
        if (it.ring) { ctx.strokeStyle = PAL.bright; ctx.lineWidth = 1; ctx.stroke(); }
        x += 12;
      } else {
        ctx.fillStyle = it.color; ctx.fillRect(x, y - 9, 8, 8);
        x += 11;
      }
      ctx.fillStyle = PAL.text;
      ctx.fillText(it.label, x, y);
      x += ctx.measureText(it.label).width + 14;
    }
  }
  function FONT_SANS_LIKE() { return "11px 'Inter', 'Microsoft YaHei', sans-serif"; }

  /* ============================================================
     模型注册表
     每个：{ title, group, kind(iter|batch), blurb, tips,
             datasets, params, cell, maxTicks, tick, stepLabel,
             init(ds,p)->model, step(model,ds,p)->改动model,
             train(model,ds,p) batch一次性训练,
             proba(model,x)->[0,1] 或 margin, metrics(model,ds,p)->[{k,v}],
             draw(model,ds,p,ctx,w,h), note(model,ds,p)->string }
     ============================================================ */
  var MODELS = {

    /* ---------- 1. 线性回归 ---------- */
    linreg: {
      title: "线性回归", group: "回归 · 梯度下降", kind: "iter",
      blurb: "用梯度下降找一条直线拟合数据。拖动学习率，看它怎么一步步滑向谷底——或者一头撞墙（发散）。",
      tips: ["看损失曲线：一直下降 = 还在学；抖动/飙升 = 学习率太大。", "λ（岭回归）把斜率往 0 拉，牺牲训练误差换平滑。", "波浪数据上测试误差下不去——这就是模型的容量上限。"],
      datasets: ["wave", "slope"],
      params: [
        { id: "lr", type: "select", label: "学习率 η", options: [["0.01", 0.01], ["0.03", 0.03], ["0.1", 0.1], ["0.3", 0.3], ["1.0", 1]], value: 0.1 },
        { id: "lam", type: "range", label: "岭回归 λ", min: 0, max: 1, step: 0.05, value: 0 },
        { id: "noise", type: "range", label: "噪声", min: 0, max: 0.8, step: 0.05, value: 0.25, data: true }
      ],
      tick: 8, maxTicks: 140,
      init: function (ds, p) { return { w: [0, 0], steps: 0, lossHist: [], testHist: [], dead: false }; },
      step: function (m, ds, p) {
        if (m.dead) return;
        var n = ds.train.length, i;
        for (var e = 0; e < 8; e++) {
          var g0 = 0, g1 = 0;
          for (i = 0; i < n; i++) {
            var d = m.w[0] + m.w[1] * ds.train[i].x - ds.train[i].y;
            g0 += d; g1 += d * ds.train[i].x;
          }
          g0 = 2 * g0 / n; g1 = 2 * g1 / n + 2 * p.lam * m.w[1];
          m.w[0] -= p.lr * g0; m.w[1] -= p.lr * g1;
          m.steps++;
          if (!Number.isFinite(m.w[0]) || Math.abs(m.w[0]) > 1e6) { m.dead = true; break; }
        }
        m.lossHist.push(mseReg(function (x) { return m.w[0] + m.w[1] * x; }, ds.train) + p.lam * m.w[1] * m.w[1]);
        m.testHist.push(mseReg(function (x) { return m.w[0] + m.w[1] * x; }, ds.test));
      },
      proba: null,
      metrics: function (m, ds) {
        var f = function (x) { return m.w[0] + m.w[1] * x; };
        return [
          { k: "训练 MSE", v: fmt(mseReg(f, ds.train)) },
          { k: "测试 MSE", v: fmt(mseReg(f, ds.test)) },
          { k: "测试 R²", v: fmt(r2(f, ds.test)) },
          { k: "步数", v: m.steps }
        ];
      },
      draw: function (m, ds, p, ctx, w, h) {
        var A = ax2(ds.view, w, h);
        regAxes(ctx, w, h, ds.view, A);
        truthCurve(ctx, ds, A, w);
        var f = function (x) { return m.w[0] + m.w[1] * x; };
        if (Number.isFinite(f(0))) {
          ctx.strokeStyle = PAL.teal; ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(A.X(ds.view.x0), A.Y(clamp(f(ds.view.x0), ds.view.y0, ds.view.y1)));
          ctx.lineTo(A.X(ds.view.x1), A.Y(clamp(f(ds.view.x1), ds.view.y0, ds.view.y1)));
          ctx.stroke();
        }
        regPts(ctx, ds, A);
        insetLine(ctx, w, h, m.lossHist, { label: "损失", color: PAL.teal });
        legend(ctx, w, h, [
          { dot: true, color: PAL.clay, label: "训练点" },
          { dot: true, color: "#0000", ring: true, label: "测试点" },
          { color: "rgba(224,178,90,.75)", label: "真实函数" }
        ]);
      },
      note: function (m, ds, p) {
        if (m.dead) return "<b>发散了！</b>损失变成天文数字。学习率太大，一步跨过了谷底。点「重置」，把 η 调小。";
        if (m.steps === 0) return "点「单步」或「自动」开始训练。直线会从 y=0 开始，一步步转到位。";
        var gap = m.testHist.length > 1 ? m.testHist[m.testHist.length - 1] - m.testHist[m.testHist.length - 2] : 0;
        if (Math.abs(gap) < 1e-5) return "损失基本不再下降：<b>收敛</b>。换到「正弦波」数据看看——再怎么学，直线也只能这样了。";
        return "w₁ = " + fmt(m.w[1]) + "，截距 = " + fmt(m.w[0]) + "。λ 会把 w₁ 往 0 拉，试试 λ=0.5。";
      }
    },

    /* ---------- 2. 多项式回归 / 偏差-方差 ---------- */
    poly: {
      title: "多项式回归", group: "回归 · 过拟合现场", kind: "batch",
      blurb: "同一段数据，degree 从 1 拉到 12：先欠拟合，再合适，最后把噪声当规律背下来。右上角是「复杂度 vs 测试误差」曲线。",
      tips: ["训练点越少（调「训练点数」），过拟合来得越快。", "λ 加大可以把高阶项压回去——这就是正则化。", "误差曲线的 U 形底部就是「合适的复杂度」。"],
      datasets: ["wave", "steps"],
      params: [
        { id: "deg", type: "range", label: "多项式阶数", min: 1, max: 12, step: 1, value: 3 },
        { id: "lam", type: "range", label: "正则化 λ", min: 0, max: 0.5, step: 0.01, value: 0 },
        { id: "nTrain", type: "range", label: "训练点数", min: 5, max: 45, step: 1, value: 12, data: true },
        { id: "noise", type: "range", label: "噪声", min: 0, max: 0.6, step: 0.05, value: 0.25, data: true }
      ],
      init: function (ds, p) { return {}; },
      train: function (m, ds, p) {
        m.errs = [];
        for (var d = 1; d <= 12; d++) {
          var co = this._fit(ds, d, p.lam);
          m.errs.push(mseReg(function (x) { return polyvalC(co, ds.view, x); }, ds.test));
        }
        m.co = this._fit(ds, p.deg, p.lam);
        m.trMse = mseReg(function (x) { return polyvalC(m.co, ds.view, x); }, ds.train);
        m.teMse = m.errs[p.deg - 1];
        var best = 1;
        for (d = 1; d <= 12; d++) if (m.errs[d - 1] < m.errs[best - 1]) best = d;
        m.best = best;
      },
      _fit: function (ds, deg, lam) {
        var xs = ds.train.map(function (p) { return p.x; }), ys = ds.train.map(function (p) { return p.y; });
        var n = deg + 1, A = [], b = [], i, r, c, j;
        for (r = 0; r < n; r++) { A.push(new Array(n).fill(0)); b.push(0); }
        var v = ds.view;
        for (i = 0; i < xs.length; i++) {
          var t = 2 * (xs[i] - v.x0) / (v.x1 - v.x0) - 1;
          var pw = new Array(n).fill(1);
          for (j = 1; j < n; j++) pw[j] = pw[j - 1] * t;
          for (r = 0; r < n; r++) {
            b[r] += pw[r] * ys[i];
            for (c = 0; c < n; c++) A[r][c] += pw[r] * pw[c];
          }
        }
        for (i = 1; i < n; i++) A[i][i] += lam;
        A[0][0] += 1e-8;
        for (c = 0; c < n; c++) {
          var piv = c;
          for (r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
          if (piv !== c) { var tA = A[piv]; A[piv] = A[c]; A[c] = tA; var tb = b[piv]; b[piv] = b[c]; b[c] = tb; }
          var d = A[c][c] || 1e-12;
          for (r = c + 1; r < n; r++) {
            var f = A[r][c] / d;
            if (!f) continue;
            for (j = c; j < n; j++) A[r][j] -= f * A[c][j];
            b[r] -= f * b[c];
          }
        }
        var co = new Array(n).fill(0);
        for (r = n - 1; r >= 0; r--) {
          var s = b[r];
          for (c = r + 1; c < n; c++) s -= A[r][c] * co[c];
          co[r] = s / (A[r][r] || 1e-12);
        }
        return co;
      },
      metrics: function (m, ds, p) {
        return [
          { k: "训练 MSE", v: fmt(m.trMse) },
          { k: "测试 MSE", v: fmt(m.teMse) },
          { k: "本数据最优阶数", v: m.best },
          { k: "状态判定", v: m.teMse > m.errs[m.best - 1] * 1.8 ? "过拟合" : (p.deg === 1 ? "欠拟合" : "合适") }
        ];
      },
      draw: function (m, ds, p, ctx, w, h) {
        var A = ax2(ds.view, w, h);
        regAxes(ctx, w, h, ds.view, A);
        truthCurve(ctx, ds, A, w);
        ctx.strokeStyle = PAL.teal; ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (var i = 0; i <= 100; i++) {
          var x = ds.view.x0 + (ds.view.x1 - ds.view.x0) * i / 100;
          var y = polyvalC(m.co, ds.view, x);
          var px = A.X(x), py = A.Y(clamp(y, ds.view.y0 - 1, ds.view.y1 + 1));
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.stroke();
        regPts(ctx, ds, A);
        insetLine(ctx, w, h, m.errs, { label: "测试误差 vs 阶数", color: PAL.teal, marker: p.deg - 1 });
        legend(ctx, w, h, [
          { dot: true, color: PAL.clay, label: "训练点" },
          { dot: true, color: "#0000", ring: true, label: "测试点" },
          { color: "rgba(224,178,90,.75)", label: "真实函数" }
        ]);
      },
      note: function (m, ds, p) {
        if (p.deg === 1) return "一条直线硬拗曲线：<b>欠拟合</b>。训练和测试误差都高。把阶数拉到 3 试试。";
        if (m.teMse > m.errs[m.best - 1] * 1.8) return "<b>过拟合</b>：训练误差很低，测试误差起飞。两条路：降低阶数，或加 λ 正则化。";
        return "当前阶数 " + p.deg + " 在测试集上误差 " + fmt(m.teMse) + "，接近最优（第 " + m.best + " 阶）。训练点数越少，U 形越陡。";
      }
    },

    /* ---------- 3. 逻辑回归 ---------- */
    logreg: {
      title: "逻辑回归", group: "分类", kind: "iter",
      blurb: "把直线的结果压进 0~1 当概率用。调阈值看精确率/召回率怎么此消彼长，勾选二次特征看它如何学会弯的边界。",
      tips: ["背景颜色 = 预测概率，亮线 = 0.5 分界，金线 = 你选的阈值。", "C 越小（正则越强）边界越平缓；C 越大越贴数据。", "双月牙上：不勾二次特征，线性逻辑回归无能为力。"],
      datasets: ["blobs", "moons", "circles", "xor"],
      params: [
        { id: "lr", type: "select", label: "学习率 η", options: [["0.05", 0.05], ["0.3", 0.3], ["1.0", 1.0], ["3.0", 3.0]], value: 1.0 },
        { id: "C", type: "select", label: "正则强度 C（1/λ）", options: [["0.01", 0.01], ["0.1", 0.1], ["1", 1], ["10", 10], ["100", 100]], value: 1 },
        { id: "thr", type: "range", label: "判定阈值", min: 0.05, max: 0.95, step: 0.05, value: 0.5, post: true },
        { id: "quad", type: "check", label: "加二次特征 (x₁², x₂², x₁x₂)", value: false },
        { id: "noise", type: "range", label: "噪声", min: 0, max: 0.5, step: 0.05, value: 0.15, data: true }
      ],
      tick: 6, maxTicks: 130, cell: 6,
      init: function (ds, p) { return { th: new Array(p.quad ? 6 : 3).fill(0), steps: 0, hist: [], quadFlag: !!p.quad }; },
      _phi: function (x, quad) {
        return quad ? [1, x[0], x[1], x[0] * x[0], x[1] * x[1], x[0] * x[1]] : [1, x[0], x[1]];
      },
      step: function (m, ds, p) {
        var n = ds.train.X.length, dim = m.th.length, i, e;
        m.quadFlag = !!p.quad;
        for (e = 0; e < 6; e++) {
          var g = new Array(dim).fill(0);
          var loss = 0;
          for (i = 0; i < n; i++) {
            var phi = this._phi(ds.train.X[i], p.quad);
            var z = 0;
            for (var j = 0; j < dim; j++) z += m.th[j] * phi[j];
            var s = 1 / (1 + Math.exp(-z));
            loss += -(ds.train.y[i] * Math.log(s + 1e-9) + (1 - ds.train.y[i]) * Math.log(1 - s + 1e-9));
            for (j = 0; j < dim; j++) g[j] += (s - ds.train.y[i]) * phi[j];
          }
          for (j = 0; j < dim; j++) {
            var reg = j === 0 ? 0 : m.th[j] / p.C;
            m.th[j] -= p.lr * (g[j] / n + reg);
          }
          m.steps++;
        }
        m.hist.push(loss / n);
      },
      proba: function (m, x) {
        var phi = this._phi(x, m.quadFlag);
        var z = 0;
        for (var j = 0; j < phi.length; j++) z += m.th[j] * phi[j];
        return 1 / (1 + Math.exp(-z));
      },
      train: null,
      metrics: function (m, ds, p) {
        var ev = clsEval(this.proba.bind(this, m), ds, p.thr);
        var t = ev.test;
        return [
          { k: "测试准确率", v: pct(t.acc) },
          { k: "精确率 / 召回率", v: fmt(t.prec, 2) + " / " + fmt(t.rec, 2) },
          { k: "F1", v: fmt(t.f1, 2) },
          { k: "AUC", v: fmt(t.auc, 2) },
          { k: "训练准确率", v: pct(ev.train.acc) },
          { k: "步数", v: m.steps }
        ];
      },
      draw: function (m, ds, p, ctx, w, h) {
        m.quadFlag = p.quad;
        var A = ax2(ds.view, w, h);
        var contours = [{ v: 0.5, color: "rgba(245,249,252,.98)", width: 1.8 }];
        if (Math.abs(p.thr - 0.5) > 0.02) {
          contours.push({ v: p.thr, color: "rgba(224,178,90,.98)", width: 1.8 });
        }
        heatCls(ctx, w, h, ds.view, A, this.proba.bind(this, m), this.cell || 6, contours);
        grid2(ctx, w, h, ds.view, A);
        ptsCls(ctx, ds, A);
        insetLine(ctx, w, h, m.hist, { label: "交叉熵损失", color: PAL.teal });
        legend(ctx, w, h, [
          { dot: true, color: PAL.clay, label: "类别1" },
          { dot: true, color: PAL.teal, label: "类别0" },
          { dot: true, color: "#0000", ring: true, label: "测试点" },
          { color: "rgba(224,178,90,.8)", label: "阈值线" }
        ]);
      },
      note: function (m, ds, p) {
        var ev = clsEval(this.proba.bind(this, m), ds, p.thr);
        var t = ev.test;
        if (m.steps === 0) return "点「自动」开始梯度下降。背景是模型眼中的概率地形。";
        if (p.thr < 0.35) return "阈值压低 → 几乎全报正例：<b>召回率 " + fmt(t.rec, 2) + "</b> 很高，精确率 " + fmt(t.prec, 2) + " 被稀释。宁可错杀的场景才这么用。";
        if (p.thr > 0.65) return "阈值抬高 → 只报最有把握的：<b>精确率 " + fmt(t.prec, 2) + "</b> 上去了，但召回率掉到 " + fmt(t.rec, 2) + "。";
        if (ds._name === "moons" && !p.quad && t.acc < 0.85) return "月牙形边界，直线切不开 → 典型的<b>特征不够</b>。勾上「二次特征」，同一条「直线」在特征空间里就能弯了。";
        return "测试准确率 " + pct(t.acc) + "，AUC " + fmt(t.auc, 2) + "。AUC 不依赖阈值，是最稳的排序能力指标。";
      }
    },

    /* ---------- 4. KNN ---------- */
    knn: {
      title: "K 近邻", group: "分类", kind: "batch",
      blurb: "没有训练过程：来一个新点，看它周围 k 个邻居投票。k 从 1 拉到 25，看边界从神经质变成老好人。",
      tips: ["k=1：训练准确率 100%——纯背答案，测试未必好。", "「量纲悬殊」数据 + 关掉标准化：边界全被大数值维度绑架。", "距离加权：近邻话语权更大，边界通常更细。"],
      datasets: ["blobs", "moons", "xor", "scaled", "circles"],
      params: [
        { id: "k", type: "range", label: "邻居数 k", min: 1, max: 25, step: 2, value: 5 },
        { id: "weight", type: "select", label: "投票方式", options: [["等权投票", "uniform"], ["距离加权", "dist"]], value: "uniform" },
        { id: "std", type: "check", label: "先做标准化", value: true },
        { id: "noise", type: "range", label: "噪声", min: 0, max: 0.5, step: 0.05, value: 0.15, data: true }
      ],
      cell: 7,
      init: function () { return { mu: [0, 0], sd: [1, 1] }; },
      train: function (m, ds, p) {
        if (p.std) {
          for (var i = 0; i < 2; i++) {
            var col = ds.train.X.map(function (x) { return x[i]; });
            var mu = mean(col);
            var sq = mean(col.map(function (v) { return v * v; }));
            m.mu[i] = mu;
            m.sd[i] = Math.sqrt(Math.max(1e-9, sq - mu * mu));
          }
        } else { m.mu = [0, 0]; m.sd = [1, 1]; }
      },
      proba: function (m, ds, p, x) {
        var d = [];
        for (var i = 0; i < ds.train.X.length; i++) {
          var qx = (x[0] - m.mu[0]) / m.sd[0], qy = (x[1] - m.mu[1]) / m.sd[1];
          var px = (ds.train.X[i][0] - m.mu[0]) / m.sd[0], py = (ds.train.X[i][1] - m.mu[1]) / m.sd[1];
          d.push({ dd: (qx - px) * (qx - px) + (qy - py) * (qy - py), y: ds.train.y[i] });
        }
        d.sort(function (a, b) { return a.dd - b.dd; });
        var k = Math.min(p.k, d.length), up = 0, down = 0;
        for (i = 0; i < k; i++) {
          var w = p.weight === "dist" ? 1 / (Math.sqrt(d[i].dd) + 1e-3) : 1;
          if (d[i].y > 0.5) up += w; else down += w;
        }
        return up / (up + down);
      },
      metrics: function (m, ds, p) {
        var self = this;
        var aTr = 0, aTe = 0;
        for (var i = 0; i < ds.train.X.length; i++) aTr += (self.proba(m, ds, p, ds.train.X[i]) >= 0.5) === (ds.train.y[i] > 0.5) ? 1 : 0;
        for (i = 0; i < ds.test.X.length; i++) aTe += (self.proba(m, ds, p, ds.test.X[i]) >= 0.5) === (ds.test.y[i] > 0.5) ? 1 : 0;
        return [
          { k: "训练准确率", v: pct(ds.train.X.length ? aTr / ds.train.X.length : NaN) },
          { k: "测试准确率", v: pct(ds.test.X.length ? aTe / ds.test.X.length : NaN) },
          { k: "k", v: p.k },
          { k: "标准化", v: p.std ? "开" : "关" }
        ];
      },
      draw: function (m, ds, p, ctx, w, h) {
        var A = ax2(ds.view, w, h);
        heatCls(ctx, w, h, ds.view, A, this.proba.bind(this, m, ds, p), this.cell, [
          { v: 0.5, color: "rgba(232,238,244,.88)", width: 1.4 }
        ]);
        grid2(ctx, w, h, ds.view, A);
        ptsCls(ctx, ds, A);
        legend(ctx, w, h, [
          { dot: true, color: PAL.clay, label: "类别1" },
          { dot: true, color: PAL.teal, label: "类别0" },
          { dot: true, color: "#0000", ring: true, label: "测试点" }
        ]);
      },
      note: function (m, ds, p) {
        var ev = clsEval(this.proba.bind(this, m, ds, p), ds, 0.5);
        if (p.k === 1) return "k=1：训练准确率 100%（每个点的最近邻就是自己），但边界破碎 → <b>高方差</b>。调大 k 试试。";
        if (!p.std && ds._name === "scaled") return "纵轴数值大 6 倍，距离被它主导 → 边界被压扁。勾上「标准化」，立刻救回来。这就是<b>预处理必须在训练集上定参数</b>的原因。";
        if (p.k >= 21) return "k=" + p.k + "：投票的人太多，边界平滑得过了头 → <b>高偏差</b>。测试准确率 " + pct(ev.test.acc) + "。";
        return "k=" + p.k + "，测试准确率 " + pct(ev.test.acc) + "。KNN 没有训练，但预测要扫全部训练点——「懒学习」的代价在预测时付。";
      }
    },

    /* ---------- 5. 决策树 ---------- */
    tree: {
      title: "决策树", group: "分类", kind: "batch",
      blurb: "每次找一个「最能把两类分开」的问题来问。深度=1 只会问一个问题；深度一深，边界变成方块拼图，也开始背噪声。",
      tips: ["深度 1~2：欠拟合，边界是一两根直线。", "深度 8 + 大噪声：训练接近满分、测试拉胯 → 过拟合。", "侧面面板会列出这棵树学到的最自信的规则。"],
      datasets: ["blobs", "moons", "xor", "circles"],
      params: [
        { id: "depth", type: "range", label: "最大深度", min: 1, max: 8, step: 1, value: 3 },
        { id: "minLeaf", type: "range", label: "叶节点最少样本", min: 1, max: 12, step: 1, value: 2 },
        { id: "noise", type: "range", label: "噪声", min: 0, max: 0.5, step: 0.05, value: 0.15, data: true }
      ],
      cell: 6,
      init: function () { return { root: null, leaves: 0 }; },
      train: function (m, ds, p) {
        m.root = growTree(ds.train.X, ds.train.y, { maxDepth: p.depth, minLeaf: p.minLeaf });
        var c = 0;
        (function cnt(n) { if (n.leaf) c++; else { cnt(n.L); cnt(n.R); } })(m.root);
        m.leaves = c;
      },
      proba: function (m, x) { return treeProba(m.root, x); },
      metrics: function (m, ds) {
        var ev = clsEval(function (x) { return treeProba(m.root, x); }, ds, 0.5);
        return [
          { k: "训练准确率", v: pct(ev.train.acc) },
          { k: "测试准确率", v: pct(ev.test.acc) },
          { k: "叶子数", v: m.leaves },
          { k: "规则", v: m.leaves > 40 ? "太碎" : "可读" }
        ];
      },
      draw: function (m, ds, p, ctx, w, h) {
        var A = ax2(ds.view, w, h);
        heatCls(ctx, w, h, ds.view, A, function (pt) { return treeProba(m.root, pt); }, this.cell, [
          { v: 0.5, color: "rgba(232,238,244,.85)", width: 1.5 }
        ]);
        grid2(ctx, w, h, ds.view, A);
        ptsCls(ctx, ds, A);
        legend(ctx, w, h, [
          { dot: true, color: PAL.clay, label: "类别1" },
          { dot: true, color: PAL.teal, label: "类别0" },
          { dot: true, color: "#0000", ring: true, label: "测试点" }
        ]);
      },
      note: function (m, ds, p) {
        var rules = treeRules(m.root, ["x₁", "x₂"]);
        var head = rules.length ? "它自己学会的规则：<br>· " + rules.join("<br>· ") : "";
        if (p.depth <= 1) return "深度 1：只会问一个问题，训练测试都不行 → <b>欠拟合</b>。<br>" + head;
        var ev = clsEval(function (x) { return treeProba(m.root, x); }, ds, 0.5);
        if (ev.train.acc > 0.97 && ev.test.acc < ev.train.acc - 0.1) return "训练 " + pct(ev.train.acc) + " vs 测试 " + pct(ev.test.acc) + "：<b>过拟合</b>。把「叶节点最少样本」调大，等于强行让每条规则多带证据。<br>" + head;
        return "测试准确率 " + pct(ev.test.acc) + "。树的边界永远是横平竖直的拼图——这是它的几何天性。<br>" + head;
      }
    },

    /* ---------- 6. 随机森林 ---------- */
    forest: {
      title: "随机森林", group: "分类 · 集成", kind: "batch",
      blurb: "一群「各自瞎一点」的树投票：每棵树只看一部分数据、每次分裂只看一部分特征，合起来反而更稳。",
      tips: ["对比右侧「单棵树 vs 森林」：同深度，森林的测试误差通常更低。", "树越少方差越大；10 棵以下边界还很跳。", "对「双月牙」这种数据，把深度调到 6 以上看效果。"],
      datasets: ["blobs", "moons", "xor", "circles"],
      params: [
        { id: "nTrees", type: "range", label: "树的数量", min: 1, max: 60, step: 1, value: 30 },
        { id: "depth", type: "range", label: "每棵树最大深度", min: 1, max: 8, step: 1, value: 5 },
        { id: "noise", type: "range", label: "噪声", min: 0, max: 0.5, step: 0.05, value: 0.15, data: true }
      ],
      cell: 8,
      init: function () { return { trees: [], single: null, seed: 5 }; },
      train: function (m, ds, p) {
        var r = rng(m.seed);
        m.trees = [];
        var Xs = [], ys = [];
        for (var b = 0; b < p.nTrees; b++) {
          Xs = []; ys = [];
          for (var i = 0; i < ds.train.X.length; i++) {
            var k = Math.floor(r() * ds.train.X.length);
            Xs.push(ds.train.X[k]); ys.push(ds.train.y[k]);
          }
          m.trees.push(growTree(Xs, ys, { maxDepth: p.depth, minLeaf: 2, rnd: r, maxFeat: 1 }));
        }
        m.single = growTree(ds.train.X, ds.train.y, { maxDepth: p.depth, minLeaf: 2 });
      },
      proba: function (m, x) {
        var s = 0;
        for (var i = 0; i < m.trees.length; i++) s += treeProba(m.trees[i], x);
        return m.trees.length ? s / m.trees.length : 0.5;
      },
      metrics: function (m, ds) {
        var ev = clsEval(this.proba.bind(this, m), ds, 0.5);
        var ev1 = clsEval(function (x) { return treeProba(m.single, x); }, ds, 0.5);
        return [
          { k: "森林 · 测试", v: pct(ev.test.acc) },
          { k: "单棵树 · 测试", v: pct(ev1.test.acc) },
          { k: "森林 · 训练", v: pct(ev.train.acc) },
          { k: "差距（单树−森林）", v: fmt(ev1.test.acc - ev.test.acc, 3) }
        ];
      },
      draw: function (m, ds, p, ctx, w, h) {
        var A = ax2(ds.view, w, h);
        heatCls(ctx, w, h, ds.view, A, this.proba.bind(this, m), this.cell, [
          { v: 0.5, color: "rgba(232,238,244,.85)", width: 1.5 }
        ]);
        grid2(ctx, w, h, ds.view, A);
        ptsCls(ctx, ds, A);
        legend(ctx, w, h, [
          { dot: true, color: PAL.clay, label: "类别1" },
          { dot: true, color: PAL.teal, label: "类别0" },
          { dot: true, color: "#0000", ring: true, label: "测试点" }
        ]);
      },
      note: function (m, ds, p) {
        var ev = clsEval(this.proba.bind(this, m), ds, 0.5);
        var ev1 = clsEval(function (x) { return treeProba(m.single, x); }, ds, 0.5);
        if (p.nTrees < 5) return "只有 " + p.nTrees + " 棵：投票样本太少，边界还很跳。拉到 30 看看平滑度变化。";
        return p.nTrees + " 棵深度 " + p.depth + " 的树投票：森林测试 " + pct(ev.test.acc) + "，单棵树 " + pct(ev1.test.acc) + "。<b>每棵树又瞎又吵，投票却更准</b>——方差被平均掉了。";
      }
    },

    /* ---------- 7. K-Means ---------- */
    kmeans: {
      title: "K-Means 聚类", group: "无监督", kind: "iter",
      blurb: "先撒 k 个中心，再反复「分配最近 → 挪到中心」。看轮廓系数怎么帮你选 k，也看它遇到月牙形怎么认栽。",
      tips: ["inertia（组内距离）随 k 增大必然下降——找「肘部」才有意义。", "双月牙 / 同心圆上 K-Means 必败：它只会切圆形块。", "k-means++ 初始化通常少走弯路（也少陷入坏解）。"],
      datasets: ["cluster3", "blobs", "moons", "circles"],
      params: [
        { id: "k", type: "range", label: "簇数 k", min: 2, max: 8, step: 1, value: 3 },
        { id: "init", type: "select", label: "初始化", options: [["随机", "rand"], ["k-means++", "pp"]], value: "pp" }
      ],
      tick: 1, maxTicks: 40, stepLabel: "迭代一步",
      init: function (ds, p) {
        var r = rng(11);
        var cents = [];
        if (p.init === "pp") {
          cents.push(ds.pts[Math.floor(r() * ds.pts.length)].slice());
          while (cents.length < p.k) {
            var d2 = ds.pts.map(function (q) {
              var best = Infinity;
              for (var i = 0; i < cents.length; i++) {
                var dx = q[0] - cents[i][0], dy = q[1] - cents[i][1];
                best = Math.min(best, dx * dx + dy * dy);
              }
              return best;
            });
            var tot = d2.reduce(function (a, b) { return a + b; }, 0);
            var pick = r() * tot, acc = 0, idx = 0;
            for (var j = 0; j < d2.length; j++) { acc += d2[j]; if (acc >= pick) { idx = j; break; } }
            cents.push(ds.pts[idx].slice());
          }
        } else {
          for (var i = 0; i < p.k; i++) cents.push(ds.pts[Math.floor(r() * ds.pts.length)].slice());
        }
        return { cents: cents, lab: new Array(ds.pts.length).fill(-1), iter: 0, moved: true };
      },
      step: function (m, ds, p) {
        var i, j, changed = false;
        for (i = 0; i < ds.pts.length; i++) {
          var best = -1, bd = Infinity;
          for (j = 0; j < m.cents.length; j++) {
            var dx = ds.pts[i][0] - m.cents[j][0], dy = ds.pts[i][1] - m.cents[j][1];
            var d = dx * dx + dy * dy;
            if (d < bd) { bd = d; best = j; }
          }
          if (m.lab[i] !== best) { m.lab[i] = best; changed = true; }
        }
        var sums = [], cnts = [];
        for (j = 0; j < m.cents.length; j++) { sums.push([0, 0]); cnts.push(0); }
        for (i = 0; i < ds.pts.length; i++) {
          var c = m.lab[i];
          if (c >= 0) { sums[c][0] += ds.pts[i][0]; sums[c][1] += ds.pts[i][1]; cnts[c]++; }
        }
        for (j = 0; j < m.cents.length; j++) {
          if (cnts[j]) {
            m.cents[j][0] = sums[j][0] / cnts[j];
            m.cents[j][1] = sums[j][1] / cnts[j];
          }
        }
        m.iter++;
        m.moved = changed;
      },
      proba: null,
      metrics: function (m, ds) {
        var inertia = 0, i, j;
        for (i = 0; i < ds.pts.length; i++) {
          var c = m.lab[i];
          if (c >= 0) {
            var dx = ds.pts[i][0] - m.cents[c][0], dy = ds.pts[i][1] - m.cents[c][1];
            inertia += dx * dx + dy * dy;
          }
        }
        var sil = m.lab.indexOf(-1) >= 0 ? NaN : silhouette(ds.pts, m.lab);
        return [
          { k: "迭代次数", v: m.iter },
          { k: "inertia（越小越紧）", v: Math.round(inertia) },
          { k: "轮廓系数（越大越好）", v: fmt(sil, 2) },
          { k: "k", v: m.cents.length }
        ];
      },
      draw: function (m, ds, p, ctx, w, h) {
        var A = ax2(ds.view, w, h);
        heatK(ctx, w, h, ds.view, A, function (x, y) {
          var best = -1, bd = Infinity;
          for (var j = 0; j < m.cents.length; j++) {
            var dx = x - m.cents[j][0], dy = y - m.cents[j][1];
            var d = dx * dx + dy * dy;
            if (d < bd) { bd = d; best = j; }
          }
          return best;
        }, m.cents.length, 8);
        grid2(ctx, w, h, ds.view, A);
        for (var i = 0; i < ds.pts.length; i++) {
          ctx.beginPath();
          ctx.arc(A.X(ds.pts[i][0]), A.Y(ds.pts[i][1]), 3.4, 0, Math.PI * 2);
          ctx.fillStyle = m.lab[i] >= 0 ? KOLORS[m.lab[i] % KOLORS.length] : PAL.dim;
          ctx.fill();
        }
        for (i = 0; i < m.cents.length; i++) {
          var cx = A.X(m.cents[i][0]), cy = A.Y(m.cents[i][1]);
          ctx.strokeStyle = PAL.bright; ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(cx - 7, cy); ctx.lineTo(cx + 7, cy);
          ctx.moveTo(cx, cy - 7); ctx.lineTo(cx, cy + 7);
          ctx.stroke();
        }
        legend(ctx, w, h, [
          { color: PAL.bright, label: "× 中心点" },
          { dot: true, color: PAL.dim, label: "未分配（灰）" }
        ]);
      },
      note: function (m, ds, p) {
        if (m.iter === 0) return "点「迭代一步」：先分配（上色），再挪中心（×）。反复点，或开「自动」。";
        if (!m.moved) return "不再有点换簇 → <b>收敛</b>。换「双月牙」数据重新跑一次，看它怎么把月牙拦腰斩断。";
        var sil = silhouette(ds.pts, m.lab);
        if (ds._name === "moons" || ds._name === "circles") return "月牙/圆环数据：K-Means 只认「到中心的距离」，切出来的必然是圆饼状 → <b>几何假设不符</b>，换密度式（DBSCAN）思路。";
        return "第 " + m.iter + " 次迭代，轮廓系数 " + fmt(sil, 2) + "。k 调大 inertia 必降——<b>别只用 inertia 选 k</b>，肘部 + 轮廓 + 业务可解释性一起看。";
      }
    },

    /* ---------- 8. PCA ---------- */
    pca: {
      title: "PCA 主成分", group: "无监督 · 降维", kind: "batch",
      blurb: "找数据最散的方向（PC1）和它的垂直方向（PC2）。把 PC2 扔掉，每个点到 PC1 的垂直线就是丢掉的信息。",
      tips: ["青色箭头 = PC1（方差最大方向），金色箭头 = PC2。", "「只保留 PC1」：看点到紫线的垂线段，那就是压缩误差。", "右上角柱状图 = 各主成分的方差占比，即信息量占比。"],
      datasets: ["long"],
      params: [
        { id: "keep", type: "select", label: "保留维度", options: [["2 维（不压缩）", 2], ["1 维（压缩）", 1]], value: 1 },
        { id: "noise", type: "range", label: "簇内散布", min: 0.1, max: 0.6, step: 0.05, value: 0.28, data: true }
      ],
      init: function () { return {}; },
      train: function (m, ds, p) {
        var n = ds.pts.length, i;
        var mu = [mean(ds.pts.map(function (q) { return q[0]; })), mean(ds.pts.map(function (q) { return q[1]; }))];
        var c11 = 0, c12 = 0, c22 = 0;
        for (i = 0; i < n; i++) {
          var dx = ds.pts[i][0] - mu[0], dy = ds.pts[i][1] - mu[1];
          c11 += dx * dx; c12 += dx * dy; c22 += dy * dy;
        }
        c11 /= n; c12 /= n; c22 /= n;
        var tr = c11 + c22, det = c11 * c22 - c12 * c12;
        var disc = Math.max(0, tr * tr / 4 - det);
        var l1 = tr / 2 + Math.sqrt(disc), l2 = Math.max(0, tr / 2 - Math.sqrt(disc));
        var v1 = Math.abs(c12) > 1e-9 ? [l1 - c22, c12] : (c11 >= c22 ? [1, 0] : [0, 1]);
        var nv = Math.hypot(v1[0], v1[1]) || 1;
        v1 = [v1[0] / nv, v1[1] / nv];
        var v2 = [-v1[1], v1[0]];
        m.mu = mu; m.v1 = v1; m.v2 = v2;
        m.ev1 = tr ? l1 / tr : 0; m.ev2 = tr ? l2 / tr : 0;
        var scores = ds.pts.map(function (q) { return (q[0] - mu[0]) * v1[0] + (q[1] - mu[1]) * v1[1]; });
        var rm = 0;
        for (i = 0; i < n; i++) {
          var q = ds.pts[i];
          var z1 = scores[i];
          var rec = p.keep === 2 ?
            [mu[0] + m.v1[0] * z1 + m.v2[0] * ((q[0] - mu[0]) * v2[0] + (q[1] - mu[1]) * v2[1]), mu[1] + m.v1[1] * z1 + m.v2[1] * ((q[0] - mu[0]) * v2[0] + (q[1] - mu[1]) * v2[1])]
            : [mu[0] + v1[0] * z1, mu[1] + v1[1] * z1];
          var ex = q[0] - rec[0], ey = q[1] - rec[1];
          rm += ex * ex + ey * ey;
        }
        m.recMse = rm / n;
        m.keep = p.keep;
      },
      proba: null,
      metrics: function (m) {
        return [
          { k: "PC1 方差占比", v: pct(m.ev1) },
          { k: "PC2 方差占比", v: pct(m.ev2) },
          { k: "信息保留", v: m.keep === 2 ? "100%" : pct(m.ev1) },
          { k: "重构 MSE", v: fmt(m.recMse) }
        ];
      },
      draw: function (m, ds, p, ctx, w, h) {
        var A = ax2(ds.view, w, h);
        grid2(ctx, w, h, ds.view, A);
        var i;
        if (p.keep === 1) {
          ctx.strokeStyle = "rgba(224,122,82,.35)"; ctx.lineWidth = 1;
          for (i = 0; i < ds.pts.length; i++) {
            var z1 = (ds.pts[i][0] - m.mu[0]) * m.v1[0] + (ds.pts[i][1] - m.mu[1]) * m.v1[1];
            var rx = m.mu[0] + m.v1[0] * z1, ry = m.mu[1] + m.v1[1] * z1;
            ctx.beginPath();
            ctx.moveTo(A.X(ds.pts[i][0]), A.Y(ds.pts[i][1]));
            ctx.lineTo(A.X(rx), A.Y(ry));
            ctx.stroke();
          }
        }
        for (i = 0; i < ds.pts.length; i++) {
          ctx.beginPath();
          ctx.arc(A.X(ds.pts[i][0]), A.Y(ds.pts[i][1]), 3.4, 0, Math.PI * 2);
          ctx.fillStyle = KOLORS[ds.grp[i] % KOLORS.length]; ctx.fill();
        }
        var drawArrow = function (v, color, label) {
          var len = 2.6;
          var x2 = m.mu[0] + v[0] * len, y2 = m.mu[1] + v[1] * len;
          ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(A.X(m.mu[0]), A.Y(m.mu[1]));
          ctx.lineTo(A.X(x2), A.Y(y2));
          ctx.stroke();
          var ang = Math.atan2(A.Y(y2) - A.Y(m.mu[1]), A.X(x2) - A.X(m.mu[0]));
          ctx.beginPath();
          ctx.moveTo(A.X(x2), A.Y(y2));
          ctx.lineTo(A.X(x2) - 10 * Math.cos(ang - 0.4), A.Y(y2) - 10 * Math.sin(ang - 0.4));
          ctx.lineTo(A.X(x2) - 10 * Math.cos(ang + 0.4), A.Y(y2) - 10 * Math.sin(ang + 0.4));
          ctx.closePath(); ctx.fill();
          ctx.font = FONT; ctx.textAlign = "left";
          ctx.fillText(label, A.X(x2) + 8, A.Y(y2) - 8);
        };
        drawArrow(m.v1, PAL.teal, "PC1");
        if (p.keep === 2) drawArrow(m.v2, PAL.gold, "PC2");
        insetBars(ctx, w, h, [
          { v: m.ev1, label: "PC1", color: PAL.teal },
          { v: m.ev2, label: "PC2", color: PAL.gold }
        ], { label: "方差占比" });
      },
      note: function (m, ds, p) {
        if (p.keep === 2) return "两个主成分都在用：只做<b>旋转坐标系</b>，没有压缩（重构 MSE = 0）。切到「1 维」看压缩代价。";
        return "只保留 PC1（方向方差占 " + pct(m.ev1) + "）：每个点到紫线的垂线段就是被扔掉的误差，重构 MSE = " + fmt(m.recMse) + "。<b>PCA = 保留方差最大的方向</b>，不是「保留最好分类的方向」——这是它和 LDA 的本质区别。";
      }
    },

    /* ---------- 9. SVM ---------- */
    svm: {
      title: "支持向量机", group: "分类", kind: "iter",
      blurb: "不只要分开，还要「分得最开」：找一条边距最大的分界线，只由最贴线的少数点（支持向量）决定。",
      tips: ["金圈点 = 支持向量：真正决定边界的就是它们。", "C 大 = 容错少（容易过拟合）；C 小 = 边距大而平缓。", "同心圆/双螺旋上切 RBF 核，看边界怎么变成等高线。"],
      datasets: ["blobs", "moons", "circles", "xor", "spiral"],
      params: [
        { id: "C", type: "select", label: "惩罚系数 C", options: [["0.01", 0.01], ["0.1", 0.1], ["1", 1], ["10", 10], ["100", 100]], value: 1 },
        { id: "kernel", type: "select", label: "核函数", options: [["linear（线性）", "linear"], ["rbf（高斯）", "rbf"]], value: "linear" },
        { id: "gamma", type: "select", label: "RBF γ", options: [["0.1", 0.1], ["0.5", 0.5], ["1", 1], ["2", 2], ["5", 5]], value: 0.5 },
        { id: "noise", type: "range", label: "噪声", min: 0, max: 0.4, step: 0.05, value: 0.15, data: true }
      ],
      tick: 10, maxTicks: 50, cell: 6,
      init: function (ds, p) {
        var r = rng(3);
        var idx = [];
        for (var i = 0; i < ds.train.X.length; i++) idx.push(i);
        if (idx.length > 100) idx = shuffle(idx, r).slice(0, 100);
        var n = idx.length;
        var X = [], y = [];
        idx.forEach(function (k) { X.push(ds.train.X[k]); y.push(ds.train.y[k] * 2 - 1); });
        var K = [], Q = [];
        var i, j;
        for (i = 0; i < n; i++) {
          K.push(new Array(n)); Q.push(new Array(n));
          for (j = 0; j < n; j++) {
            var kij;
            if (p.kernel === "rbf") {
              var dx = X[i][0] - X[j][0], dy = X[i][1] - X[j][1];
              kij = Math.exp(-p.gamma * (dx * dx + dy * dy)) + 1;
            } else {
              kij = X[i][0] * X[j][0] + X[i][1] * X[j][1] + 1;
            }
            K[i][j] = kij;
            Q[i][j] = y[i] * y[j] * kij;
          }
          Q[i][i] += 1 / (2 * p.C);
        }
        var L = 0;
        for (i = 0; i < n; i++) {
          var rs = 0;
          for (j = 0; j < n; j++) rs += Math.abs(Q[i][j]);
          L = Math.max(L, rs);
        }
        return { X: X, y: y, K: K, Q: Q, a: new Array(n).fill(0), lr: 0.9 / (L || 1), steps: 0, p: p };
      },
      step: function (m) {
        var n = m.a.length, i, j;
        for (var e = 0; e < 10; e++) {
          var qa = new Array(n).fill(0);
          for (i = 0; i < n; i++) {
            for (j = 0; j < n; j++) if (m.a[j]) qa[i] += Q_ij(m, i, j) * m.a[j];
          }
          for (i = 0; i < n; i++) {
            m.a[i] = Math.max(0, m.a[i] + m.lr * (1 - qa[i]));
          }
          m.steps++;
        }
      },
      proba: null,
      margin: function (m, x) {
        var s = 0;
        for (var i = 0; i < m.a.length; i++) {
          if (!m.a[i]) continue;
          var kx;
          if (m.p.kernel === "rbf") {
            var dx = x[0] - m.X[i][0], dy = x[1] - m.X[i][1];
            kx = Math.exp(-m.p.gamma * (dx * dx + dy * dy)) + 1;
          } else {
            kx = x[0] * m.X[i][0] + x[1] * m.X[i][1] + 1;
          }
          s += m.a[i] * m.y[i] * kx;
        }
        return s;
      },
      metrics: function (m, ds) {
        var self = this;
        var accOf = function (X, y) {
          var c = 0;
          for (var i = 0; i < X.length; i++) c += (self.margin(m, X[i]) >= 0 ? 1 : 0) === (y[i] > 0.5 ? 1 : 0) ? 1 : 0;
          return X.length ? c / X.length : NaN;
        };
        var sv = 0;
        for (var i = 0; i < m.a.length; i++) if (m.a[i] > 1e-4) sv++;
        return [
          { k: "测试准确率", v: pct(accOf(ds.test.X, ds.test.y)) },
          { k: "训练准确率", v: pct(accOf(m.X, m.y.map(function (v) { return (v + 1) / 2; }))) },
          { k: "支持向量数", v: sv + " / " + m.a.length },
          { k: "轮数", v: m.steps }
        ];
      },
      draw: function (m, ds, p, ctx, w, h) {
        var A = ax2(ds.view, w, h);
        var self = this;
        heatCls(ctx, w, h, ds.view, A, function (pt) {
          return 0.5 + 0.5 * Math.tanh(self.margin(m, pt) * 0.9);
        }, this.cell, [
          { v: 0.5, color: "rgba(232,238,244,.92)", width: 1.7 },
          { v: 0.5 + 0.358, color: "rgba(143,160,177,.8)", width: 1.1 },
          { v: 0.5 - 0.358, color: "rgba(143,160,177,.8)", width: 1.1 }
        ]);
        grid2(ctx, w, h, ds.view, A);
        ptsCls(ctx, ds, A);
        for (var i = 0; i < m.a.length; i++) {
          if (m.a[i] > 1e-4) {
            ctx.beginPath();
            ctx.arc(A.X(m.X[i][0]), A.Y(m.X[i][1]), 6.5, 0, Math.PI * 2);
            ctx.strokeStyle = PAL.gold; ctx.lineWidth = 1.6; ctx.stroke();
          }
        }
        legend(ctx, w, h, [
          { dot: true, color: PAL.clay, label: "类别1" },
          { dot: true, color: PAL.teal, label: "类别0" },
          { dot: true, color: "#0000", ring: true, label: "支持向量" }
        ]);
      },
      note: function (m, ds, p) {
        var sv = 0;
        for (var i = 0; i < m.a.length; i++) if (m.a[i] > 1e-4) sv++;
        if (m.steps === 0) return "点「自动」用对偶梯度上升解 SVM。金圈出来的点就是「说了算」的支持向量。";
        if (p.kernel === "linear" && (ds._name === "circles" || ds._name === "spiral")) return "线性核在这种数据上必败（准确率 50% 上下）。切 RBF 核：它把点扔进无穷维再切开。";
        if (p.kernel === "rbf" && p.gamma >= 2) return "γ=" + p.gamma + "：每个点自成一个小岛，训练准但测试崩 → <b>过拟合</b>。把 γ 降到 0.5 再看。";
        return (p.kernel === "rbf" ? "RBF" : "线性") + "核，支持向量 " + sv + " 个。C 控制对分错点的容忍度：调小 C 看边距变宽、金圈变多。";
      }
    },

    /* ---------- 10. GBDT 梯度提升 ---------- */
    gbdt: {
      title: "梯度提升树 GBDT", group: "回归 · 集成", kind: "iter",
      blurb: "第一棵树先瞎猜一个均值，后面每棵树只负责「收拾前面的残差」。点一次「再来一棵」，看曲线怎么一阶一阶长出来。",
      tips: ["每点一次「再来一棵」= 添加一棵修正残差的树。", "学习率小 + 树多 ≈ 步子小慢慢逼近，通常更稳。", "右上角曲线：测试误差先降后升——集成也会过拟合。"],
      datasets: ["wave", "steps"],
      params: [
        { id: "lr", type: "select", label: "学习率（收缩）", options: [["0.05", 0.05], ["0.1", 0.1], ["0.2", 0.2], ["0.5", 0.5], ["1.0", 1.0]], value: 0.2 },
        { id: "depth", type: "range", label: "每棵树深度", min: 1, max: 3, step: 1, value: 2 },
        { id: "noise", type: "range", label: "噪声", min: 0, max: 0.6, step: 0.05, value: 0.25, data: true }
      ],
      tick: 1, maxTicks: 45, stepLabel: "再来一棵",
      init: function (ds, p) {
        var xs = ds.train.map(function (q) { return q.x; });
        var ys = ds.train.map(function (q) { return q.y; });
        return { base: mean(ys), trees: [], xs: xs, ys: ys, hist: [], trHist: [], teHist: [] };
      },
      _pred: function (m, x, p) {
        var s = m.base;
        for (var i = 0; i < m.trees.length; i++) s += p.lr * regPred(m.trees[i], x);
        return s;
      },
      step: function (m, ds, p) {
        var resid = [];
        for (var i = 0; i < m.xs.length; i++) resid.push(m.ys[i] - this._pred(m, m.xs[i], p));
        var t = growReg(m.xs, resid, p.depth, 5);
        m.trees.push(t);
        var self = this;
        m.trHist.push(mseReg(function (x) { return self._pred(m, x, p); }, ds.train));
        m.teHist.push(mseReg(function (x) { return self._pred(m, x, p); }, ds.test));
      },
      proba: null,
      metrics: function (m, ds, p) {
        var self = this;
        return [
          { k: "已 boost 棵数", v: m.trees.length },
          { k: "训练 MSE", v: fmt(mseReg(function (x) { return self._pred(m, x, p); }, ds.train)) },
          { k: "测试 MSE", v: fmt(mseReg(function (x) { return self._pred(m, x, p); }, ds.test)) },
          { k: "学习率", v: p.lr }
        ];
      },
      draw: function (m, ds, p, ctx, w, h) {
        var A = ax2(ds.view, w, h);
        regAxes(ctx, w, h, ds.view, A);
        truthCurve(ctx, ds, A, w);
        var self = this;
        ctx.strokeStyle = PAL.teal; ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (var i = 0; i <= 120; i++) {
          var x = ds.view.x0 + (ds.view.x1 - ds.view.x0) * i / 120;
          var y = clamp(self._pred(m, x, p), ds.view.y0 - 1, ds.view.y1 + 1);
          var px = A.X(x), py = A.Y(y);
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.stroke();
        if (m.trees.length) {
          ctx.strokeStyle = "rgba(224,122,82,.4)"; ctx.lineWidth = 1;
          for (i = 0; i < ds.train.length; i++) {
            var pt = ds.train[i];
            var res = pt.y - self._pred(m, pt.x, p);
            ctx.beginPath();
            ctx.moveTo(A.X(pt.x), A.Y(pt.y));
            ctx.lineTo(A.X(pt.x), A.Y(pt.y - res));
            ctx.stroke();
          }
        }
        regPts(ctx, ds, A);
        insetLine(ctx, w, h, m.teHist, { label: "测试 MSE vs 棵数", color: PAL.teal, marker: m.trees.length - 1 });
        legend(ctx, w, h, [
          { dot: true, color: PAL.clay, label: "训练点" },
          { dot: true, color: "#0000", ring: true, label: "测试点" },
          { color: "rgba(224,122,82,.6)", label: "当前残差" },
          { color: "rgba(224,178,90,.75)", label: "真实函数" }
        ]);
      },
      note: function (m, ds, p) {
        if (!m.trees.length) return "初始预测 = 全体均值（一条水平线）。点「再来一棵」：新树专门学「当前还差多少」。";
        if (m.trees.length === 1) return "第 1 棵树把最粗的误差砍掉了。继续点，看曲线逐步贴上数据。";
        var te = m.teHist, tr = m.trHist;
        if (te.length > 6 && te[te.length - 1] > te[te.length - 5] && tr[tr.length - 1] < tr[tr.length - 6]) {
          return "训练误差还在降，测试误差已经开始回升 → <b>集成也会过拟合</b>。这就是为什么 XGBoost/LightGBM 要配早停。";
        }
        return m.trees.length + " 棵树，测试 MSE " + fmt(te[te.length - 1]) + "。把学习率换成 1.0、深度拉满 3 再跑：误差曲线会抖得厉害——<b>大步容易过冲</b>。";
      }
    }
  };

  function Q_ij(m, i, j) { return m.Q[i][j]; }
  function polyvalC(co, view, x) {
    var t = 2 * (x - view.x0) / (view.x1 - view.x0) - 1;
    var y = 0;
    for (var i = co.length - 1; i >= 0; i--) y = y * t + co[i];
    return y;
  }

  /* ============================================================
     引擎：挂载 + 控件 + 绘制循环
     ============================================================ */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function mount(root, key, opts) {
    var M = MODELS[key];
    if (!M) { root.innerHTML = '<div class="callout">未知模型：' + esc(key) + "</div>"; return null; }
    opts = opts || {};
    var compact = !!opts.compact;

    var paramHTML = "";
    M.datasets.forEach(function (d) {
      paramHTML += '<option value="' + d + '"' + (d === opts.dataset ? " selected" : "") + ">" + (DS_LABEL[d] || d) + "</option>";
    });
    var ctrlHTML = "";
    M.params.forEach(function (pr) {
      if (pr.type === "range") {
        ctrlHTML += '<div class="pg-param"><label><span>' + esc(pr.label) + '</span><b class="pg-val"></b></label>' +
          '<input type="range" data-p="' + pr.id + '" min="' + pr.min + '" max="' + pr.max + '" step="' + pr.step + '" value="' + pr.value + '"></div>';
      } else if (pr.type === "select") {
        var os = "";
        pr.options.forEach(function (o) { os += '<option value="' + o[1] + '"' + (o[1] === pr.value ? " selected" : "") + ">" + esc(o[0]) + "</option>"; });
        ctrlHTML += '<div class="pg-param"><label><span>' + esc(pr.label) + "</span></label><select data-p=\"" + pr.id + '">' + os + "</select></div>";
      } else if (pr.type === "check") {
        ctrlHTML += '<label class="pg-check"><input type="checkbox" data-p="' + pr.id + '"' + (pr.value ? " checked" : "") + "> " + esc(pr.label) + "</label>";
      }
    });

    root.classList.add("pg");
    root.innerHTML =
      '<div class="pg-head">' +
      '<div class="pg-title"><h3>' + esc(M.title) + '</h3><span class="chip solid">' + esc(M.group) + "</span></div>" +
      (M.datasets.length > 1 ? '<div class="pg-param pg-ds"><label><span>数据集</span></label><select data-ds>' + paramHTML + "</select></div>" : "") +
      "</div>" +
      '<p class="pg-blurb">' + esc(M.blurb) + "</p>" +
      '<div class="pg-body">' +
      '<div class="pg-stage"><canvas class="pg-canvas' + (compact ? " pg-compact" : "") + '"></canvas></div>' +
      '<div class="pg-side">' +
      '<div class="pg-controls">' + ctrlHTML + "</div>" +
      '<div class="pg-btns"></div>' +
      '<div class="pg-metrics"></div>' +
      '<div class="pg-note callout"></div>' +
      "</div></div>";

    var cv = root.querySelector(".pg-canvas");
    var metricsEl = root.querySelector(".pg-metrics");
    var noteEl = root.querySelector(".pg-note");
    var btnsEl = root.querySelector(".pg-btns");

    var S = {
      key: key, M: M, seed: 7, dsName: opts.dataset || M.datasets[0],
      ds: null, model: null, auto: null, visible: true, needDraw: false
    };
    var p = {};
    M.params.forEach(function (pr) { p[pr.id] = pr.value; });

    function readParams() {
      root.querySelectorAll("[data-p]").forEach(function (el) {
        var id = el.getAttribute("data-p");
        p[id] = el.type === "checkbox" ? el.checked : (isNaN(Number(el.value)) ? el.value : Number(el.value));
      });
    }
    function syncVals() {
      root.querySelectorAll(".pg-param").forEach(function (box) {
        var inp = box.querySelector("input[type=range]");
        if (inp) {
          var b = box.querySelector(".pg-val");
          if (b) {
            var step = Number(inp.step);
            b.textContent = step >= 1 ? String(Math.round(Number(inp.value))) : Number(inp.value).toFixed(step >= 0.1 ? 2 : 2);
          }
        }
      });
    }
    function makeData() {
      var noise = p.noise !== undefined ? p.noise : 0.15;
      if (M.datasets.indexOf(S.dsName) < 0) S.dsName = M.datasets[0];
      var kindGuess = ["wave", "slope", "steps"].indexOf(S.dsName) >= 0 ? "reg1" :
        (["cluster3", "long"].indexOf(S.dsName) >= 0 ? "clu2" : "cls2");
      if (kindGuess === "reg1") S.ds = makeReg(S.dsName, noise, S.seed, p.nTrain || (key === "poly" ? 12 : 55));
      else if (kindGuess === "clu2") S.ds = makeClu(S.dsName, noise, S.seed);
      else S.ds = makeCls(S.dsName, noise, S.seed);
      S.ds._name = S.dsName;
    }
    function train() {
      makeData();
      S.model = M.init(S.ds, p);
      if (M.kind === "batch") M.train(S.model, S.ds, p);
    }
    function draw() {
      if (!S.visible) { S.needDraw = true; return; }
      var fh = fit(cv);
      try {
        M.draw(S.model, S.ds, p, fh.ctx, fh.w, fh.h);
      } catch (err) {
        fh.ctx.fillStyle = PAL.text;
        fh.ctx.fillText("绘制出错: " + err.message, 16, 20);
      }
      metricsEl.innerHTML = M.metrics(S.model, S.ds, p).map(function (m) {
        return '<div class="pg-metric"><small>' + esc(m.k) + "</small><b>" + esc(m.v) + "</b></div>";
      }).join("");
      noteEl.innerHTML = M.note(S.model, S.ds, p);
    }
    function stopAuto() {
      if (S.auto) { clearInterval(S.auto); S.auto = null; renderBtns(); }
    }
    function renderBtns() {
      var html = "";
      if (M.kind === "iter") {
        html += '<button class="btn btn-sm" data-act="step">' + esc(M.stepLabel || "单步") + "</button>";
        html += '<button class="btn btn-sm' + (S.auto ? " btn-clay" : "") + '" data-act="auto">' + (S.auto ? "暂停" : "自动") + "</button>";
        html += '<button class="btn btn-sm btn-ghost" data-act="reset">重置</button>';
      }
      html += '<button class="btn btn-sm btn-ghost" data-act="reseed">换一批数据</button>';
      btnsEl.innerHTML = html;
    }
    btnsEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]");
      if (!b) return;
      var act = b.getAttribute("data-act");
      if (act === "step") {
        if (!S.model) train();
        for (var i = 0; i < (M.tick || 1); i++) M.step(S.model, S.ds, p);
        draw();
      } else if (act === "auto") {
        if (S.auto) { stopAuto(); return; }
        if (!S.model) train();
        S.ticks = 0;
        S.auto = setInterval(function () {
          if (!S.visible) return;
          for (var i = 0; i < (M.tick || 1); i++) M.step(S.model, S.ds, p);
          S.ticks = (S.ticks || 0) + 1;
          draw();
          var fin = false;
          try { fin = S.ticks >= (M.maxTicks || 40) || (M.done && M.done(S.model, S.ds, p)); } catch (err) { fin = true; }
          if (fin) stopAuto();
        }, 130);
        renderBtns();
      } else if (act === "reset") {
        stopAuto();
        S.model = M.init(S.ds, p);
        draw();
      } else if (act === "reseed") {
        stopAuto();
        S.seed = (S.seed * 16807 + 11) % 2147483647 || 13;
        train();
        draw();
      }
    });

    root.querySelectorAll("[data-p]").forEach(function (el) {
      var evName = el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(evName, function () {
        readParams();
        syncVals();
        var def = M.params.filter(function (q) { return q.id === el.getAttribute("data-p"); })[0];
        if (def && def.post) { draw(); return; }        // 只影响判定，如阈值
        if (def && def.data) { stopAuto(); train(); draw(); return; } // 影响数据
        if (M.kind === "batch") { train(); draw(); }
        else { stopAuto(); S.model = M.init(S.ds, p); draw(); } // 迭代型改超参 → 重新开始
      });
    });
    var dsSel = root.querySelector("[data-ds]");
    if (dsSel) dsSel.addEventListener("change", function () {
      stopAuto();
      S.dsName = dsSel.value;
      train(); draw();
    });

    if (!compact) {
      var tipsEl = document.createElement("div");
      tipsEl.className = "pg-tips";
      tipsEl.innerHTML = "<b>怎么看这张图</b><ul>" + M.tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
      root.querySelector(".pg-side").appendChild(tipsEl);
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (ents) {
        S.visible = ents[0].isIntersecting;
        if (S.visible) { S.needDraw = false; draw(); }
      }, { threshold: 0.05 });
      io.observe(root);
      S._io = io;
    }

    renderBtns();
    train();
    syncVals();
    requestAnimationFrame(draw);
    if (M.kind === "iter" && opts.autostart) {
      root.querySelector('[data-act="auto"]').click();
    }

    return {
      refresh: function () { stopAuto(); train(); draw(); },
      state: S,
      destroy: function () { stopAuto(); if (S._io) S._io.disconnect(); }
    };
  }

  window.Playground = { mount: mount, MODELS: MODELS, DS_LABEL: DS_LABEL };
})();
