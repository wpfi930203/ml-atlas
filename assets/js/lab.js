/* 实验室：4 个纯前端交互实验（无依赖、离线可用） */
(function () {
  const PAL = {
    bg: "#101a24", grid: "rgba(255,255,255,.07)", axis: "#3b4f62",
    text: "#8fa0b1", bright: "#e8eef4", clay: "#e07a52", claySoft: "rgba(224,122,82,.18)",
    teal: "#4fb3a5", tealSoft: "rgba(79,179,165,.18)", gold: "#e0b25a",
    blue: "#7fa8d0", dim: "#5d7385"
  };
  const FONT = "11px 'Cascadia Code', Consolas, monospace";
  const FONT_SANS = "12px 'Inter', 'Microsoft YaHei', sans-serif";

  function fit(cv) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = cv.getBoundingClientRect();
    const w = Math.max(rect.width, 10);
    const h = Math.max(rect.height, 10);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = PAL.bg;
    ctx.fillRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function gauss() {
    let u = 0, v = 0;
    while (!u) u = Math.random();
    while (!v) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fmt = (v, d = 3) => (Number.isFinite(v) ? v.toFixed(d) : "—");

  /* ---------- 多项式最小二乘 ---------- */
  function polyfit(xs, ys, deg) {
    const n = deg + 1;
    const A = Array.from({ length: n }, () => new Array(n).fill(0));
    const b = new Array(n).fill(0);
    for (let i = 0; i < xs.length; i++) {
      const t = 2 * xs[i] - 1;           // 与 polyval 使用同一个变量变换
      const p = new Array(n).fill(1);
      for (let j = 1; j < n; j++) p[j] = p[j - 1] * t;
      for (let r = 0; r < n; r++) {
        b[r] += p[r] * ys[i];
        for (let c = 0; c < n; c++) A[r][c] += p[r] * p[c];
      }
    }
    let tr = 0;
    for (let i = 0; i < n; i++) tr += A[i][i];
    for (let i = 0; i < n; i++) A[i][i] += 1e-6 * tr / n;
    // 高斯消元（部分主元）
    for (let col = 0; col < n; col++) {
      let piv = col;
      for (let r = col + 1; r < n; r++) if (Math.abs(A[r][col]) > Math.abs(A[piv][col])) piv = r;
      if (piv !== col) { [A[piv], A[col]] = [A[col], A[piv]]; [b[piv], b[col]] = [b[col], b[piv]]; }
      const d = A[col][col] || 1e-12;
      for (let r = col + 1; r < n; r++) {
        const f = A[r][col] / d;
        if (!f) continue;
        for (let c = col; c < n; c++) A[r][c] -= f * A[col][c];
        b[r] -= f * b[col];
      }
    }
    const coef = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) {
      let s = b[r];
      for (let c = r + 1; c < n; c++) s -= A[r][c] * coef[c];
      coef[r] = s / (A[r][r] || 1e-12);
    }
    return coef;
  }
  function polyval(coef, x) {
    const t = 2 * x - 1;
    let y = 0;
    for (let i = coef.length - 1; i >= 0; i--) y = y * t + coef[i];
    return y;
  }

  /* =========================================================
     实验 1：过拟合
     ========================================================= */
  const overfit = {
    cv: null, deg: 5, noise: 0.18, data: [], train: [],
    init() {
      this.cv = document.getElementById("cvOverfit");
      this.bind();
      this.resample();
    },
    bind() {
      const deg = document.getElementById("ofDeg"), noise = document.getElementById("ofNoise");
      deg.addEventListener("input", () => { this.deg = Number(deg.value); this.sync(); this.draw(); });
      noise.addEventListener("input", () => { this.noise = Number(noise.value); this.resample(); });
      document.getElementById("ofResample").addEventListener("click", () => this.resample());
      this.sync();
    },
    sync() {
      document.getElementById("ofDegVal").textContent = this.deg;
      document.getElementById("ofNoiseVal").textContent = this.noise.toFixed(2);
    },
    resample() {
      const N_TRAIN = 12, N_TEST = 200;
      this.data = [];
      this.train = [];
      for (let i = 0; i < N_TRAIN; i++) {
        const x = (i + 0.5) / N_TRAIN + (Math.random() - 0.5) * 0.02;
        this.data.push({ x, y: Math.sin(2 * Math.PI * x) * 0.85 + gauss() * this.noise });
        this.train.push(true);
      }
      for (let i = 0; i < N_TEST; i++) {
        const x = Math.random();
        this.data.push({ x, y: Math.sin(2 * Math.PI * x) * 0.85 + gauss() * this.noise });
        this.train.push(false);
      }
      this.draw();
    },
    fitPoly(deg) {
      const xs = [], ys = [];
      this.data.forEach((d, i) => { if (this.train[i]) { xs.push(d.x); ys.push(d.y); } });
      return polyfit(xs, ys, deg);
    },
    err(deg, subset) {
      const coef = this.fitPoly(deg);   // 永远只用训练集拟合
      let s = 0, n = 0;
      this.data.forEach((d, i) => {
        if (this.train[i] === subset) {
          const e = polyval(coef, d.x) - d.y;
          s += e * e; n++;
        }
      });
      return n ? s / n : NaN;
    },
    draw() {
      if (!this.cv || this.cv.offsetParent === null) return;
      const { ctx, w, h } = fit(this.cv);
      const pad = { l: 46, r: 18, t: 22, b: 34 };
      const X = x => pad.l + x * (w - pad.l - pad.r);
      const Y = y => h - pad.b - ((y + 1.8) / 3.6) * (h - pad.t - pad.b);

      // 网格
      ctx.strokeStyle = PAL.grid; ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const yy = pad.t + i * (h - pad.t - pad.b) / 4;
        ctx.beginPath(); ctx.moveTo(pad.l, yy); ctx.lineTo(w - pad.r, yy); ctx.stroke();
        const xv = 1 - i / 4;
        ctx.fillStyle = PAL.text; ctx.font = FONT; ctx.textAlign = "right";
        ctx.fillText((xv * 3.6 - 1.8).toFixed(1), pad.l - 8, yy + 4);
      }
      ctx.strokeStyle = PAL.axis;
      ctx.beginPath(); ctx.moveTo(pad.l, Y(0)); ctx.lineTo(w - pad.r, Y(0)); ctx.stroke();

      // 真值曲线
      ctx.setLineDash([4, 5]); ctx.strokeStyle = "rgba(143,160,177,.55)"; ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const x = i / 200, y = Math.sin(2 * Math.PI * x) * 0.85;
        i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y));
      }
      ctx.stroke(); ctx.setLineDash([]);

      // 拟合曲线
      const trX = [], trY = [];
      this.data.forEach((d, i) => { if (this.train[i]) { trX.push(d.x); trY.push(d.y); } });
      const coef = polyfit(trX, trY, this.deg);
      ctx.strokeStyle = PAL.teal; ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 240; i++) {
        const x = i / 240, y = clamp(polyval(coef, x), -1.8, 1.8);
        i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y));
      }
      ctx.stroke();

      // 数据点（测试集只抽样显示，避免糊成一片）
      this.data.forEach((d, i) => {
        const isTrain = this.train[i];
        if (!isTrain && (i - 12) % 7 !== 0) return;
        ctx.beginPath(); ctx.arc(X(d.x), Y(clamp(d.y, -1.8, 1.8)), isTrain ? 4 : 4.6, 0, Math.PI * 2);
        if (isTrain) { ctx.fillStyle = PAL.clay; ctx.fill(); }
        else { ctx.fillStyle = PAL.bg; ctx.fill(); ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2; ctx.stroke(); }
      });

      // 图例
      ctx.font = FONT; ctx.textAlign = "left";
      ctx.fillStyle = PAL.clay; ctx.fillRect(pad.l, 12, 8, 8);
      ctx.fillStyle = PAL.text; ctx.fillText("训练点", pad.l + 14, 20);
      ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2; ctx.strokeRect(w - 150, 12, 8, 8);
      ctx.fillStyle = PAL.text; ctx.fillText("测试点", w - 136, 20);

      // 指标
      const tr = this.err(this.deg, true), te = this.err(this.deg, false);
      document.getElementById("ofTrain").textContent = fmt(tr);
      document.getElementById("ofTest").textContent = fmt(te);
      document.getElementById("ofGap").textContent = fmt(te - tr);

      let best = 1, bestE = Infinity;
      for (let d = 1; d <= 12; d++) { const e = this.err(d, false); if (e < bestE) { bestE = e; best = d; } }
      document.getElementById("ofBest").textContent = "本数据测试误差最低：degree " + best;

      const gapEl = document.getElementById("ofVerdict");
      if (this.deg <= 2) {
        gapEl.textContent = "欠拟合：曲线太直，训练和测试都差。模型没能力表达数据的弯曲。";
        gapEl.className = "callout";
      } else if (te > bestE * 1.8 && te - tr > 0.02) {
        gapEl.textContent = "过拟合：训练误差很低，测试误差明显更高。模型在背噪声，不是在学规律。";
        gapEl.className = "callout";
      } else {
        gapEl.textContent = "比较合适：测试误差接近本数据的最优水平，复杂度与数据量匹配。";
        gapEl.className = "callout";
      }
    }
  };

  /* =========================================================
     实验 2：梯度下降
     ========================================================= */
  const gd = {
    cv: null, data: [], w: 0, b: 0, lrIdx: 2, steps: 0, loss: [], diverged: false, timer: null,
    LRS: [0.02, 0.05, 0.12, 0.35, 0.8],
    init() {
      this.cv = document.getElementById("cvGd");
      this.makeData();
      const lr = document.getElementById("gdLr");
      lr.addEventListener("input", () => {
        this.lrIdx = Number(lr.value);
        document.getElementById("gdLrVal").textContent = this.LRS[this.lrIdx];
        this.reset();
      });
      document.getElementById("gdStep").addEventListener("click", () => { this.stop(); this.step(); this.draw(); });
      document.getElementById("gdPlay").addEventListener("click", () => this.toggle());
      document.getElementById("gdReset").addEventListener("click", () => { this.stop(); this.reset(); this.draw(); });
      document.getElementById("gdLrVal").textContent = this.LRS[this.lrIdx];
      document.getElementById("gdLr").value = this.lrIdx;
      this.reset();
    },
    makeData() {
      this.data = [];
      for (let i = 0; i < 32; i++) {
        const x = Math.random();
        this.data.push({ x, y: 1.1 + 2.1 * x + gauss() * 0.22 });
      }
    },
    reset() {
      this.w = 0; this.b = 0; this.steps = 0; this.loss = []; this.diverged = false;
      this.update();
    },
    step() {
      if (this.diverged) return;
      const lr = this.LRS[this.lrIdx];
      let dw = 0, db = 0;
      for (const d of this.data) {
        const e = (this.w * d.x + this.b) - d.y;
        dw += 2 * e * d.x / this.data.length;
        db += 2 * e / this.data.length;
      }
      this.w -= lr * dw;
      this.b -= lr * db;
      this.steps++;
      if (!Number.isFinite(this.w) || Math.abs(this.w) > 1e4) this.diverged = true;
      this.loss.push(this.mse());
      if (this.loss.length > 400) this.loss.shift();
      this.update();
    },
    mse() {
      let s = 0;
      for (const d of this.data) { const e = this.w * d.x + this.b - d.y; s += e * e; }
      return s / this.data.length;
    },
    toggle() {
      if (this.timer) { this.stop(); return; }
      document.getElementById("gdPlay").textContent = "暂停";
      this.timer = setInterval(() => {
        if (!document.getElementById("panel-gd").classList.contains("active")) { this.stop(); return; }
        this.step();
        this.draw();
        if (this.steps >= 300 || this.diverged) this.stop();
      }, 90);
    },
    stop() {
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
      const btn = document.getElementById("gdPlay");
      if (btn) btn.textContent = "自动播放";
    },
    update() {
      document.getElementById("gdMse").textContent = fmt(this.mse());
      document.getElementById("gdW").textContent = fmt(this.w, 2);
      document.getElementById("gdB").textContent = fmt(this.b, 2);
      document.getElementById("gdSteps").textContent = this.steps;
      const note = document.getElementById("gdNote");
      if (this.diverged) {
        note.textContent = "发散了：学习率太大，参数被越推越远。真实训练里表现为 loss 变成 NaN 或爆炸。";
      } else if (this.steps === 0) {
        note.textContent = "从 w=0, b=0 出发。每点一次「单步」，参数沿负梯度方向走一小步。";
      } else if (this.mse() < 0.06) {
        note.textContent = "已经收敛到谷底附近。注意：学习率太小会慢，太大直接跨过谷底甚至发散。";
      } else {
        note.textContent = "还在下山。观察 loss 曲线的下降速度，以及学习率改变后步幅的变化。";
      }
      note.className = "callout";
    },
    draw() {
      if (!this.cv || this.cv.offsetParent === null) return;
      const { ctx, w, h } = fit(this.cv);
      const pad = { l: 48, r: 20, t: 24, b: 36 };
      const X = x => pad.l + x * (w - pad.l - pad.r);
      const Y = y => h - pad.b - ((y + 0.3) / 4.2) * (h - pad.t - pad.b);

      ctx.strokeStyle = PAL.grid;
      for (let i = 0; i <= 4; i++) {
        const yy = pad.t + i * (h - pad.t - pad.b) / 4;
        ctx.beginPath(); ctx.moveTo(pad.l, yy); ctx.lineTo(w - pad.r, yy); ctx.stroke();
        ctx.fillStyle = PAL.text; ctx.font = FONT; ctx.textAlign = "right";
        ctx.fillText(((3.9 - i / 4 * 4.2)).toFixed(1), pad.l - 8, yy + 4);
      }
      ctx.strokeStyle = PAL.axis;
      ctx.beginPath(); ctx.moveTo(pad.l, Y(0)); ctx.lineTo(w - pad.r, Y(0)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, h - pad.b); ctx.stroke();

      // 数据
      for (const d of this.data) {
        ctx.beginPath(); ctx.arc(X(d.x), Y(d.y), 4, 0, Math.PI * 2);
        ctx.fillStyle = PAL.clay; ctx.fill();
      }

      // 当前直线
      ctx.strokeStyle = PAL.teal; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(X(0), Y(clamp(this.b, -0.3, 3.9)));
      ctx.lineTo(X(1), Y(clamp(this.w + this.b, -0.3, 3.9)));
      ctx.stroke();

      // loss 内嵌图
      const iw = Math.min(160, w * 0.3), ih = 62, ix = w - pad.r - iw, iy = pad.t + 4;
      ctx.fillStyle = "rgba(16,26,36,.85)"; ctx.fillRect(ix, iy, iw, ih);
      ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.strokeRect(ix, iy, iw, ih);
      ctx.fillStyle = PAL.text; ctx.font = "9px 'Cascadia Code', monospace"; ctx.textAlign = "left";
      ctx.fillText("LOSS", ix + 6, iy + 12);
      if (this.loss.length > 1) {
        const maxL = Math.max(...this.loss.slice(0, 100), 0.05);
        ctx.strokeStyle = PAL.gold; ctx.lineWidth = 1.6; ctx.beginPath();
        this.loss.forEach((l, i) => {
          const px = ix + 6 + (i / Math.max(this.loss.length - 1, 1)) * (iw - 12);
          const py = iy + ih - 6 - clamp(l / maxL, 0, 1) * (ih - 22);
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        });
        ctx.stroke();
      }
    }
  };

  /* =========================================================
     实验 3：K-Means
     ========================================================= */
  const km = {
    cv: null, pts: [], k: 3, cents: [], assign: [], iter: 0, timer: null,
    init() {
      this.cv = document.getElementById("cvKm");
      this.cv.addEventListener("click", e => {
        const r = this.cv.getBoundingClientRect();
        this.pts.push({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
        this.reset(false);
        this.draw();
      });
      document.getElementById("kmK").addEventListener("input", e => {
        this.k = Number(e.target.value);
        document.getElementById("kmKVal").textContent = this.k;
        this.reset(false); this.draw();
      });
      document.getElementById("kmStep").addEventListener("click", () => { this.stop(); this.step(); this.draw(); });
      document.getElementById("kmRun").addEventListener("click", () => this.run());
      document.getElementById("kmReset").addEventListener("click", () => { this.stop(); this.makeBlobs(); this.reset(false); this.draw(); });
      this.makeBlobs();
      this.reset(false);
    },
    makeBlobs() {
      this.pts = [];
      const centers = [];
      for (let i = 0; i < 3; i++) centers.push({ x: 0.25 + Math.random() * 0.5, y: 0.25 + Math.random() * 0.5 });
      for (const c of centers) {
        for (let i = 0; i < 24; i++) {
          this.pts.push({ x: clamp(c.x + gauss() * 0.07, 0.02, 0.98), y: clamp(c.y + gauss() * 0.07, 0.02, 0.98) });
        }
      }
    },
    reset(keepAssign) {
      this.iter = 0;
      this.cents = [];
      const pool = this.pts.slice();
      for (let i = 0; i < this.k && pool.length; i++) {
        const idx = Math.floor(Math.random() * pool.length);
        this.cents.push({ x: pool[idx].x, y: pool[idx].y });
        pool.splice(idx, 1);
      }
      this.assign = this.pts.map(() => -1);
      if (!keepAssign) this.updateMetrics();
    },
    step() {
      if (!this.cents.length) this.reset(false);
      const k = this.cents.length;
      this.assign = this.pts.map(p => {
        let best = 0, bd = Infinity;
        for (let i = 0; i < k; i++) {
          const d = (p.x - this.cents[i].x) ** 2 + (p.y - this.cents[i].y) ** 2;
          if (d < bd) { bd = d; best = i; }
        }
        return best;
      });
      for (let i = 0; i < k; i++) {
        const members = this.pts.filter((_, j) => this.assign[j] === i);
        if (members.length) {
          this.cents[i] = {
            x: members.reduce((s, p) => s + p.x, 0) / members.length,
            y: members.reduce((s, p) => s + p.y, 0) / members.length
          };
        }
      }
      this.iter++;
      this.updateMetrics();
    },
    inertia() {
      let s = 0;
      this.pts.forEach((p, j) => {
        const c = this.cents[this.assign[j]];
        if (c) s += (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
      });
      return s * 10000;
    },
    updateMetrics() {
      document.getElementById("kmIter").textContent = this.iter;
      document.getElementById("kmKv").textContent = this.k;
      document.getElementById("kmInertia").textContent = this.iter ? Math.round(this.inertia()) : "—";
      document.getElementById("kmNote").textContent = this.iter === 0
        ? "随机初始化了 " + this.k + " 个中心。点「单步」看一次「分配 → 重算中心」，或点画布加点。"
        : this.iter < 4
          ? "中心还在移动。注意：初始中心的位置会影响最终结果，这是 K-Means 的随机性来源。"
          : "已基本稳定。簇内平方和越小越紧，但 K 越大它必然越小——所以不能只靠它选 K。";
    },
    run() {
      this.stop();
      let n = 0;
      this.timer = setInterval(() => {
        if (!document.getElementById("panel-km").classList.contains("active")) { this.stop(); return; }
        this.step(); this.draw(); n++;
        if (n >= 10) this.stop();
      }, 260);
    },
    stop() { if (this.timer) clearInterval(this.timer); this.timer = null; },
    draw() {
      if (!this.cv || this.cv.offsetParent === null) return;
      const { ctx, w, h } = fit(this.cv);
      const pad = 12;
      const X = x => pad + x * (w - pad * 2);
      const Y = y => pad + y * (h - pad * 2);
      const cols = ["#e07a52", "#4fb3a5", "#e0b25a", "#7fa8d0", "#c58ad0", "#9ecb8f"];

      ctx.strokeStyle = PAL.grid; ctx.lineWidth = 1;
      for (let i = 0; i <= 6; i++) {
        const gx = pad + i * (w - pad * 2) / 6;
        ctx.beginPath(); ctx.moveTo(gx, pad); ctx.lineTo(gx, h - pad); ctx.stroke();
      }

      this.pts.forEach((p, j) => {
        const a = this.assign[j];
        ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 4.2, 0, Math.PI * 2);
        ctx.fillStyle = a >= 0 ? cols[a % cols.length] : "#6b8194";
        ctx.globalAlpha = a >= 0 ? 0.9 : 0.55;
        ctx.fill(); ctx.globalAlpha = 1;
      });

      this.cents.forEach((c, i) => {
        ctx.beginPath(); ctx.arc(X(c.x), Y(c.y), 10, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(16,26,36,.9)"; ctx.fill();
        ctx.strokeStyle = cols[i % cols.length]; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(X(c.x) - 4, Y(c.y)); ctx.lineTo(X(c.x) + 4, Y(c.y));
        ctx.moveTo(X(c.x), Y(c.y) - 4); ctx.lineTo(X(c.x), Y(c.y) + 4);
        ctx.stroke();
      });

      ctx.fillStyle = PAL.text; ctx.font = FONT; ctx.textAlign = "left";
      ctx.fillText("点击画布添加样本 · " + this.pts.length + " 个点", pad + 4, h - 4);
    }
  };

  /* =========================================================
     实验 4：阈值与指标
     ========================================================= */
  const th = {
    cv: null, pos: [], neg: [], p: 0.35, threshold: 0.5, counts: {},
    init() {
      this.cv = document.getElementById("cvTh");
      const p = document.getElementById("thP"), t = document.getElementById("thT");
      p.addEventListener("input", () => {
        this.p = Number(p.value) / 100;
        document.getElementById("thPVal").textContent = Math.round(this.p * 100) + "%";
        this.makeData(); this.draw();
      });
      t.addEventListener("input", () => {
        this.threshold = Number(t.value) / 100;
        document.getElementById("thTVal").textContent = this.threshold.toFixed(2);
        this.draw();
      });
      document.getElementById("thTVal").textContent = this.threshold.toFixed(2);
      this.makeData();
    },
    score(mu) {
      return clamp(mu + gauss() * 0.17, 0.01, 0.99);
    },
    makeData() {
      const N = 320;
      const nPos = Math.round(N * this.p);
      this.pos = []; this.neg = [];
      for (let i = 0; i < nPos; i++) this.pos.push(this.score(0.68));
      for (let i = 0; i < N - nPos; i++) this.neg.push(this.score(0.42));
      this.roc = null;
    },
    calc(threshold) {
      const posPred = this.pos.filter(s => s >= threshold).length;
      const negPred = this.neg.filter(s => s >= threshold).length;
      const TP = posPred, FN = this.pos.length - posPred;
      const FP = negPred, TN = this.neg.length - negPred;
      const precision = TP + FP ? TP / (TP + FP) : 0;
      const recall = TP + FN ? TP / (TP + FN) : 0;
      const F1 = precision + recall ? 2 * precision * recall / (precision + recall) : 0;
      const acc = (TP + TN) / (TP + TN + FP + FN);
      return { TP, FP, FN, TN, precision, recall, F1, acc };
    },
    buildROC() {
      const rows = [];
      for (let i = 0; i <= 100; i++) {
        const t = i / 100;
        const c = this.calc(t);
        rows.push({ t, fpr: c.FP / (c.FP + c.TN || 1), tpr: c.recall });
      }
      this.roc = rows;
    },
    draw() {
      if (!this.cv || this.cv.offsetParent === null) return;
      const { ctx, w, h } = fit(this.cv);
      const pad = { l: 40, r: 20, t: 22, b: 40 };
      const X = x => pad.l + x * (w - pad.l - pad.r);
      const Y = y => h - pad.b - y * (h - pad.t - pad.b);

      // 轴
      ctx.strokeStyle = PAL.axis;
      ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, h - pad.b); ctx.lineTo(w - pad.r, h - pad.b); ctx.stroke();
      ctx.fillStyle = PAL.text; ctx.font = FONT;
      ctx.textAlign = "center";
      for (let i = 0; i <= 5; i++) {
        const xv = i / 5;
        ctx.fillText(xv.toFixed(1), X(xv), h - pad.b + 16);
      }
      ctx.textAlign = "left";
      ctx.fillText("预测分数 →", pad.l, h - 8);

      // 直方图
      const bins = 26, bw = (w - pad.l - pad.r) / bins;
      const posH = new Array(bins).fill(0), negH = new Array(bins).fill(0);
      this.pos.forEach(s => { posH[Math.min(bins - 1, Math.floor(s * bins))]++; });
      this.neg.forEach(s => { negH[Math.min(bins - 1, Math.floor(s * bins))]++; });
      const maxH = Math.max(...posH, ...negH, 1);
      const midY = (h - pad.b + pad.t) / 2;
      const maxBar = (h - pad.b - pad.t) / 2 - 10;

      for (let i = 0; i < bins; i++) {
        const x = pad.l + i * bw;
        const hp = (posH[i] / maxH) * maxBar;
        const hn = (negH[i] / maxH) * maxBar;
        ctx.fillStyle = "rgba(224,122,82,.55)";
        ctx.fillRect(x + 1, midY - hp, bw - 2, hp);
        ctx.fillStyle = "rgba(79,179,165,.45)";
        ctx.fillRect(x + 1, midY, bw - 2, hn);
      }
      ctx.strokeStyle = "rgba(255,255,255,.15)";
      ctx.beginPath(); ctx.moveTo(pad.l, midY); ctx.lineTo(w - pad.r, midY); ctx.stroke();

      // 阈值线
      const tx = X(this.threshold);
      ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(tx, pad.t); ctx.lineTo(tx, h - pad.b); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = PAL.gold; ctx.font = FONT; ctx.textAlign = "center";
      ctx.fillText("阈值 " + this.threshold.toFixed(2), clamp(tx, pad.l + 40, w - pad.r - 40), pad.t - 6);

      // 图例
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(224,122,82,.85)"; ctx.fillRect(w - 190, pad.t + 2, 9, 9);
      ctx.fillStyle = PAL.text; ctx.fillText("正例", w - 176, pad.t + 10);
      ctx.fillStyle = "rgba(79,179,165,.8)"; ctx.fillRect(w - 130, pad.t + 2, 9, 9);
      ctx.fillStyle = PAL.text; ctx.fillText("负例", w - 116, pad.t + 10);

      // 指标
      const c = this.calc(this.threshold);
      document.getElementById("thPrec").textContent = fmt(c.precision, 2);
      document.getElementById("thRec").textContent = fmt(c.recall, 2);
      document.getElementById("thF1").textContent = fmt(c.F1, 2);
      document.getElementById("thAcc").textContent = fmt(c.acc, 2);
      document.getElementById("thCM").textContent = "TP " + c.TP + " · FP " + c.FP + " · FN " + c.FN + " · TN " + c.TN;

      const base = Math.max(this.p, 1 - this.p);
      const baseEl = document.getElementById("thBase");
      baseEl.textContent = fmt(base, 2);
      baseEl.parentElement.className = "metric " + (c.acc < base ? "bad" : "");

      const note = document.getElementById("thNote");
      if (this.threshold < 0.35) {
        note.textContent = "阈值偏低：宁可错报也不漏报，召回率高、精确率低。适合筛查。";
      } else if (this.threshold > 0.62) {
        note.textContent = "阈值偏高：只报最有把握的，精确率高、召回率低。适合自动拦截。";
      } else {
        note.textContent = "阈值居中：精确率与召回率在拉扯。没有标准答案，取决于误报和漏报哪个更贵。";
      }

      // ROC 内嵌图
      if (!this.roc) this.buildROC();
      const size = Math.min(150, w * 0.28), rx = w - pad.r - size, ry = h - pad.b - size - 10;
      ctx.fillStyle = "rgba(16,26,36,.9)"; ctx.fillRect(rx - 6, ry - 6, size + 12, size + 12);
      ctx.strokeStyle = "rgba(255,255,255,.14)"; ctx.strokeRect(rx, ry, size, size);
      ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(rx, ry + size); ctx.lineTo(rx + size, ry); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = PAL.teal; ctx.lineWidth = 1.8; ctx.beginPath();
      this.roc.forEach((r, i) => {
        const px = rx + r.fpr * size, py = ry + size - r.tpr * size;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      });
      ctx.stroke();
      const cur = this.calc(this.threshold);
      const cfpr = cur.FP / (cur.FP + cur.TN || 1);
      ctx.beginPath(); ctx.arc(rx + cfpr * size, ry + size - cur.recall * size, 4, 0, Math.PI * 2);
      ctx.fillStyle = PAL.gold; ctx.fill();
      ctx.fillStyle = PAL.text; ctx.font = "9px 'Cascadia Code', monospace"; ctx.textAlign = "left";
      ctx.fillText("ROC", rx + 4, ry + 12);
    }
  };

  /* ---------- Tabs ---------- */
  const DEMOS = { of: overfit, gd: gd, km: km, th: th };

  function activate(key) {
    const tabs = Array.from(document.querySelectorAll(".lab-tab"));
    const panels = Array.from(document.querySelectorAll(".lab-panel"));
    tabs.forEach(t => t.setAttribute("aria-selected", String(t.dataset.tab === key)));
    panels.forEach(p => {
      const on = p.id === "panel-" + key;
      p.classList.toggle("active", on);
      p.hidden = !on;
    });
    if (history.replaceState) {
      try { history.replaceState(null, "", "#" + key); } catch (e) { /* file:// 下可能被限制 */ }
    }
    const d = DEMOS[key];
    if (d) setTimeout(() => d.draw(), 30);
  }

  function mountTabs() {
    document.querySelectorAll(".lab-tab").forEach(tab => {
      tab.addEventListener("click", () => activate(tab.dataset.tab));
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    mountTabs();
    overfit.init();
    gd.init();
    km.init();
    th.init();
    const initial = (location.hash || "").replace("#", "");
    activate(DEMOS[initial] ? initial : "of");

    let rt;
    window.addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        Object.values(DEMOS).forEach(d => d.draw());
      }, 150);
    });
  });
})();
