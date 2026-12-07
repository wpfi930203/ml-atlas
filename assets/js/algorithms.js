/* 199 算法图谱：21 支分类浏览、搜索、详情、交互试验场、教材与代码联动 */
(function () {
  "use strict";
  const CAT = window.ML_CATALOG_199 || [];
  const DOCS = window.ML_ATLAS_DOCS || {};
  if (!CAT.length) return;
  const M = window.ML || { weeks: [] };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ITEMS = [];
  CAT.forEach((cat) => cat.items.forEach((it) => ITEMS.push(Object.assign({}, it, { cat }))));
  const state = { cat: "all", q: "", gid: ITEMS[0].gid };

  const weekTitle = (n) => {
    const w = (M.weeks || []).find(x => x.n === n);
    return w ? w.title : "第 " + n + " 周";
  };

  /* 分类 → 默认对应周 */
  const WEEK_BY_CAT = {
    1: [19], 2: [2, 14], 3: [1], 4: [2], 5: [4, 12], 6: [6], 7: [13],
    8: [3, 4], 9: [5], 10: [9, 17], 11: [2], 12: [20], 13: [3], 14: [4, 5],
    15: [5, 13], 16: [1], 17: [18], 18: [6], 19: [7], 20: [19], 21: [7]
  };
  function weeksFor(it) {
    const n = it.name;
    if (/时间序列|Prophet|ARIMA|自回归|移动平均|Holt|LSTM 时间序列/.test(n)) return [17, 9];
    if (/CNN|ResNet|DenseNet|AlexNet|Transformer|Attention|注意力|LSTM|GRU|RNN|GAN|自编码|神经网络/.test(n)) return [19, 16];
    if (/随机森林|决策树|ID3|C4\.5|梯度提升|XGBoost|LightGBM|Adaboost|极端随机/.test(n)) return [5, 13];
    if (/支持向量/.test(n)) return [4, 5];
    if (/K ?近邻/.test(n)) return [4];
    if (/逻辑回归|朴素贝叶斯/.test(n)) return [4];
    if (/线性回归|Ridge|Lasso|弹性网络回归|广义线性|局部加权|高斯过程/.test(n)) return [3];
    if (/K-means|K-Means|层次聚类|DBSCAN|GMM|谱聚类|均值漂移|Birch|模糊 ?C/.test(n)) return [7];
    if (/主成分|t-SNE|UMAP|线性判别|独立成分|因子分析|Isomap|奇异值|多维尺度|局部线性嵌入|核PCA/.test(n)) return [7];
    if (/异常|孤立森林|LOF|One-Class/.test(n)) return [14];
    if (/AUC|ROC|混淆|精确率|召回率|F1|交叉验证|评估/.test(n)) return [4, 12];
    return WEEK_BY_CAT[it.cat.id] || [1];
  }

  /* 与站内游乐场 10 个模型的对应 */
  const PLAY = { linreg: "线性回归", poly: "多项式回归", logreg: "逻辑回归", knn: "K 近邻", tree: "决策树", forest: "随机森林", kmeans: "K-Means 聚类", pca: "PCA 主成分", svm: "支持向量机", gbdt: "梯度提升树" };
  function playFor(it) {
    const n = it.name;
    if (/多项式回归|多项式核回归/.test(n)) return "poly";
    if (/线性回归|Ridge|Lasso|弹性网络回归|广义线性/.test(n)) return "linreg";
    if (/逻辑回归/.test(n)) return "logreg";
    if (/K 近邻|K近邻/.test(n)) return "knn";
    if (/极端随机森林|随机森林/.test(n)) return "forest";
    if (/决策树|ID3|C4\.5/.test(n)) return "tree";
    if (/K-means|K-Means|Mini-Batch|模糊 C|模糊C/.test(n)) return "kmeans";
    if (/主成分/.test(n)) return "pca";
    if (/支持向量|SVM/.test(n)) return "svm";
    if (/XGBoost|LightGBM|Adaboost|梯度提升|GBDT/.test(n)) return "gbdt";
    return null;
  }

  const sideClass = (s) => (s.indexOf("左") >= 0 ? "left" : "right");

  /* ---------- 侧栏分类 ---------- */
  const catHost = document.getElementById("algoCats");
  let catHtml = '<button type="button" class="algo-cat all" data-cat="all" aria-pressed="true"><span class="algo-cat-id">00</span><span class="algo-cat-name">全部算法</span><span class="algo-cat-n">' + ITEMS.length + "</span></button>";
  let lastSide = null;
  CAT.forEach(c => {
    if (c.side !== lastSide) {
      const sideCount = CAT.filter(x => x.side === c.side).reduce((n, x) => n + x.items.length, 0);
      catHtml += '<div class="algo-group">' + esc(c.side) + "（" + sideCount + "）</div>";
      lastSide = c.side;
    }
    catHtml += '<button type="button" class="algo-cat ' + sideClass(c.side) + '" data-cat="' + c.id + '" aria-pressed="false">' +
      '<span class="algo-cat-id">' + String(c.id).padStart(2, "0") + "</span>" +
      '<span class="algo-cat-name">' + esc(c.name) + "</span>" +
      '<span class="algo-cat-n">' + c.items.length + "</span></button>";
  });
  catHost.innerHTML = catHtml;

  /* ---------- 列表 ---------- */
  const listHost = document.getElementById("algoList");
  const listMeta = document.getElementById("algoListMeta");

  function filtered() {
    const q = state.q.trim().toLowerCase();
    return ITEMS.filter(it => {
      if (state.cat !== "all" && it.cat.id !== Number(state.cat)) return false;
      if (!q) return true;
      const hay = [it.name, it.cat.name, it.theory, it.intuitive, it.code_id].join(" ").toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }

  function renderList() {
    const list = filtered();
    listMeta.textContent = (state.cat === "all" ? "全部 21 支" : String(state.cat).padStart(2, "0") + " " + CAT.find(c => c.id === Number(state.cat)).name) + " · " + list.length + " 项";
    listHost.innerHTML = list.map(it => {
      const cat = it.cat;
      return '<button type="button" class="algo-item' + (it.gid === state.gid ? " is-active" : "") + '" data-gid="' + it.gid + '">' +
        '<span class="algo-item-id">' + esc(it.code_id) + "</span>" +
        '<span class="algo-item-name">' + esc(it.name) + "</span>" +
        (playFor(it) ? '<span class="algo-item-pg" title="站内可交互">试</span>' : "") + "</button>";
    }).join("");
    listHost.querySelectorAll("[data-gid]").forEach(b => b.addEventListener("click", () => select(Number(b.getAttribute("data-gid")))));
  }

  /* ---------- 详情 ---------- */
  const detail = document.getElementById("algoDetail");
  let pgState = { p1: 0.4, p2: 0.5 };

  function select(gid) {
    const it = ITEMS.find(x => x.gid === gid);
    if (!it) return;
    state.gid = gid;
    pgState = { p1: 0.4, p2: 0.5 };
    const weeks = weeksFor(it);
    const play = playFor(it);
    const doc = DOCS[it.cat.id] || "";

    detail.innerHTML =
      '<div class="algo-meta"><span class="algo-side-tag ' + sideClass(it.cat.side) + '">' + esc(it.cat.side) + "</span>" +
      "<span>" + esc(it.cat.id + ". " + it.cat.name) + "</span><span>#" + it.gid + " / 199</span></div>" +
      "<h2>" + esc(it.name) + "</h2>" +
      '<div class="algo-cards">' +
      '<div class="algo-card"><b>正式教材</b><p>' + esc(it.theory) + "</p></div>" +
      '<div class="algo-card theory"><b>通俗解释</b><p>' + esc(it.intuitive) + "</p></div>" +
      "</div>" +
      '<div class="algo-pg">' +
      '<div class="algo-pg-head"><b>交互试验场</b><span>类型：' + esc(it.pg) + "</span></div>" +
      '<canvas id="algoCanvas" width="720" height="260"></canvas>' +
      '<div class="algo-params">' +
      '<label>参数 1<input type="range" id="algoP1" min="0" max="1" step="0.02" value="0.4"></label>' +
      '<label>参数 2<input type="range" id="algoP2" min="0" max="1" step="0.02" value="0.5"></label>' +
      '<span class="algo-pg-note">拖动滑块，看边界/曲线/分布如何变化</span></div></div>' +
      '<div class="algo-code"><div class="algo-code-head"><b>参考代码</b><button type="button" id="algoCopy">复制代码</button></div>' +
      "<pre><code>" + esc(it.code) + "</code></pre></div>" +
      '<div class="algo-links">' +
      "<div><b>回到学习路径</b>" + weeks.map(n => '<a href="learn.html#week-' + String(n).padStart(2, "0") + '">第 ' + n + " 周 · " + esc(weekTitle(n)) + "</a>").join("") + "</div>" +
      (play ? '<div><b>站内游乐场</b><a href="play.html">' + esc(PLAY[play]) + "（可调参数）→</a></div>" : "") +
      '<div><b>本章代码</b><a href="code.html#atlas' + String(it.cat.id).padStart(2, "0") + '">第 ' + String(it.cat.id).padStart(2, "0") + " 章 · " + esc(it.cat.name) + " 参考代码 →</a></div>" +
      "</div>" +
      (doc ? '<details class="algo-doc"><summary>展开第 ' + String(it.cat.id).padStart(2, "0") + " 章完整教材（本章 " + it.cat.items.length + " 项）</summary><div class=\"algo-doc-body\">" + doc + "</div></details>" : "");

    const canvas = document.getElementById("algoCanvas");
    const draw = () => {
      if (window.PlaygroundEngine) window.PlaygroundEngine.render(canvas, it, pgState.p1, pgState.p2);
    };
    const p1 = document.getElementById("algoP1"), p2 = document.getElementById("algoP2");
    p1.value = pgState.p1; p2.value = pgState.p2;
    p1.addEventListener("input", () => { pgState.p1 = Number(p1.value); draw(); });
    p2.addEventListener("input", () => { pgState.p2 = Number(p2.value); draw(); });
    draw();

    document.getElementById("algoCopy").addEventListener("click", (e) => {
      const btn = e.currentTarget;
      const write = navigator.clipboard ? navigator.clipboard.writeText(it.code) : Promise.reject();
      write.then(() => { btn.textContent = "已复制 ✓"; setTimeout(() => (btn.textContent = "复制代码"), 1200); })
        .catch(() => { btn.textContent = "复制失败"; });
    });

    if (window.history && history.replaceState) {
      try { history.replaceState(null, "", "#item-" + it.gid); } catch (e) { /* file:// 忽略 */ }
    }
    renderList();
    document.querySelectorAll(".algo-cat").forEach(b => b.setAttribute("aria-pressed", String(b.getAttribute("data-cat") === String(state.cat))));
  }

  /* ---------- 搜索 / 分类 ---------- */
  const search = document.getElementById("algoSearch");
  search.addEventListener("input", () => {
    state.q = search.value;
    state.cat = "all";
    document.querySelectorAll(".algo-cat").forEach(x => x.setAttribute("aria-pressed", String(x.getAttribute("data-cat") === "all")));
    renderList();
    const first = filtered()[0];
    if (first) select(first.gid);
    else detail.innerHTML = '<div class="algo-empty">没有匹配的算法。换个关键词，或清空搜索。</div>';
  });

  catHost.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    const id = b.getAttribute("data-cat");
    state.cat = id === "all" ? "all" : Number(id);
    state.q = "";
    search.value = "";
    renderList();
    document.querySelectorAll(".algo-cat").forEach(x => x.setAttribute("aria-pressed", String(x.getAttribute("data-cat") === String(state.cat))));
    // 自动选中该分类第一项
    const first = filtered()[0];
    if (first) select(first.gid);
    renderList();
  });

  // 初始：hash 支持
  const m = (location.hash || "").match(/item-(\d+)/);
  const c = (location.hash || "").match(/cat-(\d+)/);
  if (c) { state.cat = Number(c[1]); }
  const init = m ? Number(m[1]) : (filtered()[0] || ITEMS[0]).gid;
  state.gid = init;
  renderList();
  select(init);
})();
