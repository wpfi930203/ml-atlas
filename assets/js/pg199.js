
// Interactive HTML5 Canvas Playground Engine for all 12 simulation families
window.PlaygroundEngine = (function() {
  function drawGrid(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }

  function render(canvas, item, p1, p2) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    drawGrid(ctx, w, h);
    const pg = item.pg;

    if (pg === 'reg') {
      // Regression / Regularization interactive curve fitting
      const noise = p1 * 40;
      const complexity = Math.max(1, Math.round(p2 * 6));
      ctx.fillStyle = '#38bdf8';
      const pts = [];
      for (let i = 0; i < 35; i++) {
        const x = 40 + (w - 80) * (i / 34);
        const nx = (i / 34) * 2 - 1;
        const yTrue = h * 0.55 - Math.sin(nx * 2.5) * 70 - nx * 30;
        const y = yTrue + Math.sin(i * 12.9898) * noise;
        pts.push([x, y]);
        ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let px = 40; px <= w - 40; px += 4) {
        const nx = ((px - 40) / (w - 80)) * 2 - 1;
        const yFit = h * 0.55 - (complexity >= 2 ? Math.sin(nx * 2.5) * 70 * Math.min(1, complexity / 3) : 0) - nx * 35 + (complexity > 4 ? Math.sin(nx * 14) * (complexity - 4) * 10 : 0);
        if (px === 40) ctx.moveTo(px, yFit); else ctx.lineTo(px, yFit);
      }
      ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.font = '13px sans-serif';
      ctx.fillText(`噪声强度: ${(p1*100).toFixed(0)}% | 模型复杂度/正则平滑: 阶数 ${complexity}`, 16, 24);
    } else if (pg === 'clf' || pg === 'nn' || pg === 'kernel') {
      // 2D Decision boundary visualization
      const margin = 0.2 + p1 * 1.5;
      const nonlin = p2 * 1.5;
      const step = 12;
      for (let x = 0; x < w; x += step) {
        for (let y = 0; y < h; y += step) {
          const nx = (x / w) * 2 - 1, ny = (y / h) * 2 - 1;
          const score = ny - nonlin * Math.sin(nx * 3.14 * margin) * 0.45;
          ctx.fillStyle = score > 0 ? 'rgba(56, 189, 248, 0.18)' : 'rgba(244, 63, 94, 0.18)';
          ctx.fillRect(x, y, step, step);
        }
      }
      for (let i = 0; i < 40; i++) {
        const nx = Math.sin(i * 4.3) * 0.8, ny = Math.cos(i * 7.1) * 0.75;
        const cls = ny > nonlin * Math.sin(nx * 3.14 * margin) * 0.45;
        ctx.fillStyle = cls ? '#38bdf8' : '#f43f5e';
        ctx.beginPath(); ctx.arc((nx + 1) * w / 2, (ny + 1) * h / 2, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#e2e8f0'; ctx.font = '13px sans-serif';
      ctx.fillText(`核/边界频率: ${margin.toFixed(2)} | 非线性弯曲度: ${nonlin.toFixed(2)}`, 16, 24);
    } else if (pg === 'cluster') {
      // K clusters with adjustable spread & K
      const K = Math.max(2, Math.min(6, Math.round(2 + p1 * 4)));
      const spread = 15 + p2 * 45;
      const colors = ['#38bdf8', '#f43f5e', '#4ade80', '#facc15', '#c084fc', '#fb923c'];
      for (let k = 0; k < K; k++) {
        const cx = w * (0.2 + 0.6 * ((k % 3) / 2));
        const cy = h * (k < 3 ? 0.35 : 0.72);
        ctx.fillStyle = colors[k];
        for (let i = 0; i < 18; i++) {
          const ang = i * 2.39996, rad = ((i % 7) / 7) * spread;
          ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#e2e8f0'; ctx.font = '13px sans-serif';
      ctx.fillText(`簇数量 K = ${K} | 簇内离散度 = ${spread.toFixed(0)}`, 16, 24);
    } else if (pg === 'prob' || pg === 'stat' || pg === 'scale' || pg === 'outlier') {
      // Bell / skewed distribution with threshold / outlier highlight
      const mu = (p1 - 0.5) * 2;
      const sigma = 0.25 + p2 * 0.75;
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3; ctx.beginPath();
      for (let px = 30; px <= w - 30; px += 3) {
        const x = ((px - 30) / (w - 60)) * 6 - 3;
        const pdf = Math.exp(-0.5 * Math.pow((x - mu) / sigma, 2)) / (sigma * 2.5066);
        const py = h - 40 - pdf * 110;
        if (px === 30) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      // Highlight critical / outlier region
      const cutX = 30 + ((mu + 1.96 * sigma + 3) / 6) * (w - 60);
      ctx.strokeStyle = '#f43f5e'; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(cutX, 30); ctx.lineTo(cutX, h - 40); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#e2e8f0'; ctx.font = '13px sans-serif';
      ctx.fillText(`均值/位置 μ = ${mu.toFixed(2)} | 标准差/尺度 σ = ${sigma.toFixed(2)} | 红线: 临界/异常阈值`, 16, 24);
    } else if (pg === 'opt') {
      // Gradient descent trajectory on 2D contour
      const lr = 0.05 + p1 * 0.35;
      const mom = p2 * 0.85;
      for (let r = 20; r <= 140; r += 24) {
        ctx.strokeStyle = 'rgba(148,163,184,0.25)';
        ctx.beginPath(); ctx.ellipse(w/2, h/2, r*1.6, r*0.8, 0, 0, Math.PI*2); ctx.stroke();
      }
      let x = -1.8, y = 1.4, vx = 0, vy = 0;
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let s = 0; s < 30; s++) {
        const px = w/2 + x * 90, py = h/2 + y * 60;
        if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        const gx = 0.6 * x, gy = 2.2 * y;
        vx = mom * vx - lr * gx; vy = mom * vy - lr * gy;
        x += vx; y += vy;
      }
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.font = '13px sans-serif';
      ctx.fillText(`学习率 η = ${lr.toFixed(2)} | 动量 β = ${mom.toFixed(2)} (绿线为收敛轨迹)`, 16, 24);
    } else if (pg === 'ts') {
      // Time series decomposition & forecast
      const freq = 1 + p1 * 4;
      const trend = (p2 - 0.5) * 60;
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let i = 0; i < 80; i++) {
        const px = 30 + (w - 60) * (i / 79);
        const py = h * 0.55 - (i / 79) * trend - Math.sin((i / 79) * Math.PI * 2 * freq) * 45;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        if (i === 55) { ctx.stroke(); ctx.strokeStyle = '#facc15'; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.moveTo(px, py); }
      }
      ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#e2e8f0'; ctx.font = '13px sans-serif';
      ctx.fillText(`季节周期频率 = ${freq.toFixed(1)} | 趋势斜率 = ${trend.toFixed(0)} (黄虚线为预测区间)`, 16, 24);
    } else if (pg === 'eval' || pg === 'info' || pg === 'loss') {
      // ROC / Loss / Entropy curve
      const power = 0.15 + p1 * 1.5;
      ctx.strokeStyle = '#64748b'; ctx.setLineDash([4,4]);
      ctx.beginPath(); ctx.moveTo(40, h-30); ctx.lineTo(w-40, 30); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        const val = Math.pow(t, power);
        const px = 40 + t * (w - 80), py = (h - 30) - val * (h - 60);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      const auc = 1 / (power + 1);
      ctx.fillStyle = '#e2e8f0'; ctx.font = '13px sans-serif';
      ctx.fillText(`曲线曲率参数 = ${power.toFixed(2)} | 面积/指标估值 ≈ ${auc.toFixed(3)}`, 16, 24);
    } else {
      // dim / rl: 2D manifold or GridWorld
      const angle = p1 * Math.PI;
      ctx.fillStyle = '#c084fc';
      for (let i = 0; i < 60; i++) {
        const t = (i / 60) * 4 * Math.PI;
        const x = w/2 + Math.cos(t + angle) * (t * 8) * (0.5 + p2*0.6);
        const y = h/2 + Math.sin(t + angle) * (t * 5);
        ctx.fillStyle = `hsl(${i*5}, 80%, 60%)`;
        ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI*2); ctx.fill();
      }
      ctx.fillStyle = '#e2e8f0'; ctx.font = '13px sans-serif';
      ctx.fillText(`视角/策略参数1 = ${p1.toFixed(2)} | 展开/探索参数2 = ${p2.toFixed(2)}`, 16, 24);
    }
  }
  return { render };
})();
