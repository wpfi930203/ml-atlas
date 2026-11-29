/* 教程插图：手绘卡片风格的 SVG（无依赖，随教程内嵌渲染）
   用法：教程里写 [[fig:overfit]]，learn.js 会把占位 div 替换成对应 SVG。
*/
(function () {
  "use strict";
  const C = {
    ink: "#1f2a36", grey: "#6f7787", light: "#cfd6df", paper: "#fffdf7",
    clay: "#c2552f", teal: "#2a7d72", gold: "#c9973e", blue: "#4a7fae", soft: "#f1ece1"
  };
  const F = 'font-family="\'Segoe Print\', \'Comic Sans MS\', \'Microsoft YaHei\', cursive"';
  const S = 'font-family="\'Microsoft YaHei\', sans-serif"';

  const svg = (w, h, body) =>
    '<svg viewBox="0 0 ' + w + " " + h + '" role="img" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:' + C.paper + '">' + body + "</svg>";

  const txt = (x, y, t, o) => {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" ' + (o.font || F) + ' font-size="' + (o.size || 13) + '" fill="' + (o.fill || C.ink) +
      '" text-anchor="' + (o.anchor || "start") + '"' + (o.bold ? ' font-weight="700"' : "") + ">" + t + "</text>";
  };
  const line = (x1, y1, x2, y2, o) => {
    o = o || {};
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (o.stroke || C.ink) +
      '" stroke-width="' + (o.w || 1.2) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : "") + "/>";
  };
  const rect = (x, y, w, h, o) => {
    o = o || {};
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (o.fill || "none") +
      '" stroke="' + (o.stroke || C.ink) + '" stroke-width="' + (o.w || 1.2) + '" rx="' + (o.r || 0) + '"/>';
  };
  const circle = (cx, cy, r, o) => {
    o = o || {};
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (o.fill || C.ink) + '" stroke="' + (o.stroke || "none") +
      '" stroke-width="' + (o.w || 0) + '"/>';
  };
  const path = (d, o) => {
    o = o || {};
    return '<path d="' + d + '" fill="' + (o.fill || "none") + '" stroke="' + (o.stroke || C.ink) +
      '" stroke-width="' + (o.w || 1.6) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : "") + "/>";
  };

  const figs = {
    /* 0a. 四种学习范式 */
    paradigm: function () {
      const box = (x, y, title, sub, color) =>
        rect(x, y, 240, 92, { stroke: C.light, fill: "#fffdf7", r: 10 }) +
        txt(x + 14, y + 26, title, { size: 15, bold: true, fill: color }) +
        txt(x + 14, y + 50, sub, { size: 11.5, fill: C.grey });
      return svg(560, 250,
        txt(12, 22, "有没有标签？", { size: 13, bold: true, fill: C.ink }) +
        txt(12, 42, "有 → 监督学习", { size: 12, fill: C.clay }) +
        txt(12, 60, "没有 → 无监督 / 自监督", { size: 12, fill: C.teal }) +
        box(20, 78, "监督学习", "给 (x, y) 学映射：分类 / 回归", C.clay) +
        box(280, 78, "无监督学习", "只给 x：聚类 / 降维 / 异常", C.teal) +
        box(20, 182, "自监督学习", "从数据造标签：掩码预测 / 对比", C.blue) +
        box(280, 182, "强化学习", "与环境交互，用奖励学策略", C.gold) +
        txt(300, 28, "标签从哪来？", { size: 13, bold: true, fill: C.ink }) +
        txt(300, 48, "人标的 → 监督", { size: 12, fill: C.grey }) +
        txt(300, 64, "自己造的 → 自监督", { size: 12, fill: C.grey })
      );
    },

    /* 0b. 训练 / 验证 / 测试 */
    split3: function () {
      let b = txt(14, 24, "一份数据，三种角色", { size: 14, bold: true, fill: C.ink });
      b += rect(20, 40, 300, 34, { fill: "#eaf1ec", stroke: C.light, r: 6 });
      b += rect(324, 40, 110, 34, { fill: "#fdf1d8", stroke: C.light, r: 6 });
      b += rect(438, 40, 100, 34, { fill: "#f7e9e2", stroke: C.light, r: 6 });
      b += txt(170, 62, "训练集 70%", { anchor: "middle", size: 12, fill: C.ink });
      b += txt(379, 62, "验证集 15%", { anchor: "middle", size: 12, fill: C.ink });
      b += txt(488, 62, "测试集 15%", { anchor: "middle", size: 12, fill: C.ink });
      b += line(20, 82, 538, 82, { stroke: C.light });
      // 图例逐行左对齐，避免文字互相压盖
      b += circle(28, 102, 4, { fill: C.teal }) +
        txt(40, 106, "训练：拟合参数（模型从这里学）", { size: 12, fill: C.ink });
      b += circle(28, 130, 4, { fill: C.gold }) +
        txt(40, 134, "验证：选模型、调参、定阈值（可以反复看）", { size: 12, fill: C.ink });
      b += circle(28, 158, 4, { fill: C.clay }) +
        txt(40, 162, "测试：只用一次（反复看就是泄漏）", { size: 12, fill: C.ink });
      b += txt(20, 196, "反例：用测试集反复调参 = 提前看考卷，报告的数字不再可信。", { size: 11.5, fill: C.grey });
      return svg(560, 210, b);
    },
    /* 1. 过拟合：三块小图 */
    overfit: function () {
      const panel = (ox, title, color, curve, note) =>
        txt(ox + 90, 22, title, { anchor: "middle", size: 14, bold: true, fill: color }) +
        rect(ox + 10, 30, 170, 120, { stroke: C.light }) +
        line(ox + 10, 150, ox + 180, 150, { stroke: C.light }) +
        line(ox + 10, 30, ox + 10, 150, { stroke: C.light }) +
        curve(ox) + note(ox);
      return svg(560, 210,
        panel(0, "① 欠拟合", C.grey, (o) => path("M" + (o + 25) + " 135 L" + (o + 165) + " 60", { stroke: C.grey, w: 2.4 }), (o) =>
          txt(o + 95, 176, "一条直线硬套曲线", { anchor: "middle", size: 12, fill: C.grey })) +
        panel(190, "② 刚好", C.teal, (o) => path("M" + (o + 22) + " 138 Q" + (o + 60) + " 60 " + (o + 95) + " 100 T" + (o + 168) + " 78", { stroke: C.teal, w: 2.6 }), (o) =>
          txt(o + 95, 176, "抓住了趋势，没背噪声", { anchor: "middle", size: 12, fill: C.teal })) +
        panel(380, "③ 过拟合", C.clay, (o) => path("M" + (o + 22) + " 140 C" + (o + 45) + " 40 " + (o + 60) + " 145 " + (o + 80) + " 60 S" + (o + 120) + " 150 " + (o + 140) + " 55 S" + (o + 162) + " 140 " + (o + 170) + " 95", { stroke: C.clay, w: 2.2 }), (o) =>
          txt(o + 95, 176, "每个点都穿过，拐得离谱", { anchor: "middle", size: 12, fill: C.clay }))
      );
    },

    /* 2. 偏差-方差：U 形测试误差 */
    biasvar: function () {
      let body = rect(40, 20, 480, 165, { stroke: C.light });
      body += line(60, 170, 505, 170, { stroke: C.grey });
      body += line(60, 170, 60, 30, { stroke: C.grey });
      body += txt(508, 190, "模型复杂度 →", { anchor: "end", size: 12, fill: C.grey });
      body += txt(54, 26, "误差", { anchor: "end", size: 12, fill: C.grey });
      // 训练误差：随复杂度单调下降（y 越大 = 误差越小）
      body += path("M75 62 C 160 110, 330 145, 500 156", { stroke: C.teal, w: 2.4 });
      // 测试误差：先降后升的 U 形
      body += path("M75 56 C 115 105, 165 118, 225 118 C 335 118, 420 72, 500 46", { stroke: C.clay, w: 2.4, dash: "7 4" });
      body += txt(300, 162, "训练误差：一直降", { size: 12, fill: C.teal });
      body += txt(300, 96, "测试误差：先降后升", { size: 12, fill: C.clay, anchor: "middle" });
      body += line(225, 170, 225, 124, { stroke: C.gold, dash: "4 3" });
      body += circle(225, 118, 4, { fill: C.gold });
      body += line(225, 170, 225, 184, { stroke: C.gold, w: 1 });
      body += txt(232, 196, "甜点：再复杂就亏了", { size: 12, fill: C.gold });
      return svg(560, 208, body);
    },

    /* 3. 梯度下降：等高线 + 路径 */
    gd: function () {
      let b = "";
      for (let i = 0; i < 5; i++) b += '<ellipse cx="270" cy="110" rx="' + (40 + i * 42) + '" ry="' + (24 + i * 24) + '" fill="none" stroke="' + C.light + '"/>';
      b += circle(270, 110, 4, { fill: C.clay });
      b += txt(280, 106, "谷底（最优）", { size: 12, fill: C.clay });
      const pts = [[90, 40], [120, 55], [165, 78], [200, 95], [230, 103], [252, 107]];
      for (let i = 1; i < pts.length; i++) {
        b += line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], { stroke: C.teal, w: 2 });
        b += circle(pts[i][0], pts[i][1], 3.5, { fill: C.teal });
      }
      b += circle(90, 40, 4, { fill: C.teal });
      b += txt(60, 28, "起点", { size: 12, fill: C.teal });
      b += txt(100, 128, "每一步 = 负梯度方向 × 步长", { size: 12, fill: C.teal });
      b += txt(380, 88, "步长太小：走不动", { size: 12, fill: C.grey });
      b += txt(380, 108, "步长太大：跨过谷底", { size: 12, fill: C.clay });
      return svg(560, 200, b);
    },

    /* 4. 混淆矩阵 */
    confusion: function () {
      const cw = 120, ch = 64, x0 = 150, y0 = 50;
      const cell = (x, y, label, n, colorBuf) =>
        rect(x, y, cw, ch, { stroke: C.light, fill: colorBuf || C.paper }) +
        txt(x + cw / 2, y + 26, label, { anchor: "middle", size: 13, fill: C.ink }) +
        txt(x + cw / 2, y + 50, n, { anchor: "middle", size: 15, bold: true, fill: C.ink });
      return svg(560, 228,
        txt(x0 + cw, 22, "预测：不良", { anchor: "middle", size: 13, bold: true, fill: C.clay }) +
        txt(x0 + cw * 2, 22, "预测：良品", { anchor: "middle", size: 13, bold: true, fill: C.teal }) +
        txt(130, y0 + 36, "实际", { anchor: "end", size: 13, fill: C.grey }) +
        txt(130, y0 + 52, "不良", { anchor: "end", size: 13, fill: C.clay }) +
        txt(130, y0 + ch + 36, "实际", { anchor: "end", size: 13, fill: C.grey }) +
        txt(130, y0 + ch + 52, "良品", { anchor: "end", size: 13, fill: C.teal }) +
        cell(x0, y0, "TP 抓到", "120", "#eaf1ec") +
        cell(x0 + cw, y0, "FN 漏报 ✗", "18", "#f7e9e2") +
        cell(x0, y0 + ch, "FP 误报 ✗", "30", "#f7e9e2") +
        cell(x0 + cw, y0 + ch, "TN 放过", "832", "#eaf1ec") +
        txt(x0, 196, "漏报 = 客户收到坏件；误报 = 好件被报废。", { size: 11.5, fill: C.grey }) +
        txt(x0, 214, "两者代价不同，阈值就不该默认 0.5。", { size: 11.5, fill: C.grey })
      );
    },
    /* 5. 阈值与两类分布 */
    threshold: function () {
      let b = rect(30, 20, 500, 150, { stroke: C.light });
      b += line(40, 160, 520, 160, { stroke: C.grey });
      b += txt(520, 178, "模型打分 →", { anchor: "end", size: 12, fill: C.grey });
      // 两个分布（用路径近似）
      b += path("M55 158 Q 120 40 185 158", { stroke: C.teal, w: 2.2 });
      b += path("M280 158 Q 350 30 420 158", { stroke: C.clay, w: 2.2 });
      b += txt(62, 96, "良品分数", { size: 12, fill: C.teal });
      b += txt(432, 96, "不良分数", { size: 12, fill: C.clay });
      b += line(300, 40, 300, 165, { stroke: C.gold, w: 2, dash: "6 4" });
      b += txt(306, 54, "阈值", { size: 12, fill: C.gold });
      b += txt(316, 76, "往右调：误报少、漏报多", { size: 11.5, fill: C.grey });
      b += txt(210, 120, "重叠区", { size: 11.5, fill: C.grey, anchor: "middle" });
      return svg(560, 190, b);
    },

    /* 6. 决策树切一刀 */
    tree: function () {
      let b = rect(40, 20, 230, 170, { stroke: C.light });
      b += txt(155, 15, "", {});
      b += line(40, 100, 270, 100, { stroke: C.clay, w: 2, dash: "6 4" });
      b += txt(48, 92, "x₂ > 0.4 ?", { size: 12, fill: C.clay });
      const pts = [[70, 60], [95, 75], [120, 55], [150, 70], [180, 62], [210, 80], [240, 66], [80, 130], [110, 145], [140, 128], [175, 140], [205, 150], [235, 132]];
      pts.forEach((p, i) => { b += circle(p[0], p[1], 4, { fill: i < 7 ? C.clay : C.teal }); });
      b += txt(155, 205, "每个问题把平面切一刀", { anchor: "middle", size: 12, fill: C.grey });
      // 树结构
      b += txt(360, 30, "根：x₂ > 0.4 ?", { size: 12, fill: C.ink });
      b += line(360, 40, 330, 70, { stroke: C.grey });
      b += line(360, 40, 430, 70, { stroke: C.grey });
      b += txt(300, 84, "否：x₁ > 0 ?", { size: 11.5, fill: C.teal });
      b += txt(410, 84, "是：不良占 82%", { size: 11.5, fill: C.clay });
      b += line(320, 92, 300, 120, { stroke: C.grey, dash: "3 3" });
      b += line(320, 92, 370, 120, { stroke: C.grey, dash: "3 3" });
      b += txt(270, 136, "良 95%", { size: 11.5, fill: C.teal });
      b += txt(360, 136, "良 71%", { size: 11.5, fill: C.gold });
      b += txt(250, 196, "树 = 一串 if-else，边界是横竖方块", { size: 11.5, fill: C.grey });
      return svg(560, 215, b);
    },

    /* 7. K-Means 三步 */
    kmeans: function () {
      const panel = (ox, title, bodyFn) =>
        txt(ox + 85, 20, title, { anchor: "middle", size: 13, bold: true, fill: C.ink }) +
        rect(ox + 5, 30, 160, 130, { stroke: C.light }) + bodyFn(ox);
      const pts = [[30, 50], [55, 70], [40, 95], [70, 110], [95, 60], [120, 80], [140, 55], [145, 105], [110, 120], [65, 135]];
      const drawPts = (o, fill) => pts.map((p) => circle(o + 15 + p[0], 25 + p[1], 3.5, { fill: fill })).join("");
      return svg(560, 195,
        panel(0, "① 撒下 K 个中心", (o) => drawPts(o, C.grey) +
          circle(o + 15 + 45, 25 + 75, 6, { fill: "none", stroke: C.clay, w: 2 }) +
          circle(o + 15 + 125, 25 + 85, 6, { fill: "none", stroke: C.teal, w: 2 })) +
        panel(190, "② 每点归最近中心", (o) => drawPts(o, C.teal) +
          circle(o + 15 + 45, 25 + 75, 6, { fill: "none", stroke: C.clay, w: 2 }) +
          circle(o + 15 + 125, 25 + 85, 6, { fill: "none", stroke: C.teal, w: 2 }) +
          txt(o + 85, 182, "边界是直线（谁近归谁）", { anchor: "middle", size: 11, fill: C.grey })) +
        panel(380, "③ 中心挪到平均", (o) => drawPts(o, C.teal) +
          circle(o + 15 + 60, 25 + 85, 6, { fill: "none", stroke: C.clay, w: 2 }) +
          circle(o + 15 + 118, 25 + 88, 6, { fill: "none", stroke: C.teal, w: 2 }) +
          txt(o + 85, 182, "重复 ②③ 直到不动", { anchor: "middle", size: 11, fill: C.grey }))
      );
    },

    /* 8. PCA：主方向与投影 */
    pca: function () {
      let b = rect(30, 20, 340, 170, { stroke: C.light });
      const pts = [];
      for (let i = 0; i < 40; i++) {
        const t = (i / 39 - 0.5) * 2.2;
        const jx = (Math.sin(i * 7.3) * 0.18), jy = (Math.cos(i * 5.1) * 0.10);
        pts.push([180 + t * 120 + jx * 40, 110 + t * 42 + jy * 40]);
      }
      pts.forEach((p) => { b += circle(p[0], p[1], 3.2, { fill: C.teal }); });
      b += line(80, 152, 300, 60, { stroke: C.clay, w: 2.6 });
      b += txt(278, 52, "PC1：最散的方向", { size: 12, fill: C.clay });
      b += line(180, 110, 250, 128, { stroke: C.grey, w: 1.4, dash: "4 3" });
      b += line(250, 128, 258, 86, { stroke: C.gold, w: 1.2, dash: "2 3" });
      b += txt(262, 92, "丢掉的距离", { size: 11, fill: C.gold });
      b += txt(40, 200, "把点投影到 PC1：一维表示，垂直距离就是误差", { size: 11.5, fill: C.grey });
      b += txt(400, 50, "不改变数据，只换坐标轴", { size: 12, fill: C.grey });
      b += txt(400, 70, "保留方差大的轴", { size: 12, fill: C.grey });
      b += txt(400, 88, "= 保留最多信息", { size: 12, fill: C.grey });
      return svg(560, 210, b);
    },

    /* 9. 时间切分 vs 随机切分 */
    split: function () {
      let b = txt(30, 20, "随机切分（错）", { size: 13, bold: true, fill: C.clay });
      const w = 40;
      for (let i = 0; i < 12; i++) b += rect(30 + i * (w + 4), 30, w, 26, { fill: i % 3 === 0 ? "#f7e9e2" : "#eaf1ec", stroke: C.light }) + txt(30 + i * (w + 4) + w / 2, 48, "D" + (i + 1), { anchor: "middle", size: 10, fill: C.grey });
      b += txt(30, 80, "训练集里混进了未来的日子 → 模型提前看过答案", { size: 11.5, fill: C.clay });
      b += txt(30, 118, "按时间切分（对）", { size: 13, bold: true, fill: C.teal });
      for (let i = 0; i < 12; i++) b += rect(30 + i * (w + 4), 128, w, 26, { fill: i < 9 ? "#eaf1ec" : "#fdf1d8", stroke: C.light }) + txt(30 + i * (w + 4) + w / 2, 146, "D" + (i + 1), { anchor: "middle", size: 10, fill: C.grey });
      b += txt(30, 176, "前 9 天训练、后 3 天考试 —— 考试内容模型真的没见过", { size: 11.5, fill: C.teal });
      return svg(560, 195, b);
    },

    /* 10. 端到端管线 */
    pipeline: function () {
      const steps = ["原始数据", "清洗 / 切分", "特征", "模型", "阈值", "上线监控"];
      let b = "";
      steps.forEach((s, i) => {
        const x = 22 + i * 90;
        b += rect(x, 40, 76, 46, { fill: i === 0 ? "#fdf1d8" : "#eef2f1", stroke: C.light, r: 8 });
        b += txt(x + 38, 68, s, { anchor: "middle", size: 12, fill: C.ink });
        if (i < steps.length - 1) b += line(x + 78, 63, x + 90, 63, { stroke: C.grey, w: 1.6 });
      });
      b += txt(22, 110, "每一步都可能出错；出错时先用「上一环节」的产物做对照", { size: 11.5, fill: C.grey });
      b += txt(22, 132, "线上指标掉了 → 先查输入漂移，再查标签延迟，最后才怀疑模型", { size: 11.5, fill: C.clay });
      return svg(560, 150, b);
    },

    /* 11. 数据漂移 */
    drift: function () {
      let b = rect(30, 20, 480, 150, { stroke: C.light });
      b += path("M60 150 Q 150 40 240 150", { stroke: C.teal, w: 2.2 });
      b += path("M240 150 Q 330 60 420 150", { stroke: C.clay, w: 2.2, dash: "6 4" });
      b += txt(120, 92, "训练时", { size: 12, fill: C.teal });
      b += txt(420, 108, "现在", { size: 12, fill: C.clay });
      b += line(40, 150, 500, 150, { stroke: C.grey });
      b += txt(60, 176, "输入分布变了（PSI > 0.2），模型没变，但它看到的世界变了", { size: 11.5, fill: C.grey });
      return svg(560, 190, b);
    }
  };

  window.FIGS = figs;
  window.FIG = function (key) {
    return figs[key] ? figs[key]() : '<div class="callout">缺少插图：' + key + "</div>";
  };
})();
