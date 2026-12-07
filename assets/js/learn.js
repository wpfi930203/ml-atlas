/* 教程页：渲染 12 周正文、挂载内嵌游乐场、自测判分、已读进度 */
(function () {
  "use strict";
  const esc = window.Atlas.escapeHTML;
  const L = window.ML_LESSONS || {};
  const Q = window.ML_QUIZ || {};
  const KEY = "ml-atlas-lessons-v1";
  const ids = Object.keys(L).sort();
  let current = null;

  const sideEl = document.getElementById("lessonNav");
  const contentEl = document.getElementById("lessonContent");
  let mountedPG = [];

  function readSet() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch (e) { return {}; }
  }
  function writeSet(o) {
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* 隐私模式 */ }
  }
  function doneCount() {
    const d = readSet();
    return ids.filter((id) => d[id]).length;
  }

  function renderSide() {
    const d = readSet();
    sideEl.innerHTML = ids.map((id) => {
      const l = L[id];
      return '<button type="button" data-go="' + id + '" aria-current="' + (id === current) + '">' +
        '<span class="no">W' + String(l.week).padStart(2, "0") + "</span>" +
        "<span>" + esc(l.title) + "</span>" +
        (d[id] ? '<span class="done-mark">✓</span>' : "") +
        "</button>";
    }).join("") +
      '<p class="small muted" style="margin:12px 4px 0">已读 <b>' + doneCount() + "</b> / " + ids.length + " 篇 · 进度存在本机</p>";
  }

  const ATLAS_CATS = {"1":"神经网络","2":"异常值处理","3":"参数估计","4":"归一化","5":"模型评估","6":"信息论","7":"正则化","8":"损失函数","9":"核方法","10":"时间序列","11":"数据预处理","12":"强化学习","13":"回归","14":"分类","15":"集成","16":"概率分布","17":"统计检验","18":"特征选择","19":"降维","20":"优化","21":"聚类"};
  const ATLAS_WEEK = {"1":[1,16],"2":[2,4,11],"3":[13],"4":[5,14,8],"5":[9,14,15],"6":[18,6],"7":[19,21],"8":[14,10],"9":[10,17],"10":[11,14],"11":[5,20],"12":[5,20],"13":[15,7],"14":[2,14],"15":[7,18],"16":[1],"17":[10],"18":[17],"19":[1,20],"20":[5,11]};
  function atlasHTML(week) {
    const ids = ATLAS_WEEK[week] || [];
    if (!ids.length) return "";
    return '<aside class="lesson-atlas"><b>199 算法图谱</b><span>这一周牵涉的算法分支：</span><div class="lesson-atlas-links">' +
      ids.map(n => '<a href="algorithms.html#cat-' + n + '">' + String(n).padStart(2, "0") + " " + ATLAS_CATS[n] + "</a>").join("") +
      '<a href="algorithms.html">全部 199 项 →</a></div></aside>';
  }

  function quizHTML(qs) {
    if (!qs.length) return "";
    return '<section class="quiz" id="quiz">' +
      "<h3>本周自测</h3>" +
      '<p class="quiz-hint">点选项立即判分；答完会给出解释。三题都能讲清楚，再往下走。</p>' +
      qs.map((q, i) =>
        '<div class="quiz-item" data-q="' + i + '">' +
        '<p class="quiz-q"><span class="qno">Q' + (i + 1) + "</span>" + esc(q.q) + "</p>" +
        '<div class="quiz-opts">' + q.o.map((o, j) =>
          '<button type="button" class="quiz-opt" data-i="' + j + '">' + String.fromCharCode(65 + j) + ". " + esc(o) + "</button>"
        ).join("") + "</div>" +
        '<div class="quiz-exp">' + esc(q.why) + "</div>" +
        "</div>"
      ).join("") +
      '<p class="small muted quiz-score" hidden></p>' +
      "</section>";
  }

  function render(id) {
    if (!L[id]) id = ids[0];
    current = id;
    const l = L[id];
    const done = !!readSet()[id];
    const idx = ids.indexOf(id);
    const prev = ids[idx - 1], next = ids[idx + 1];

    mountedPG.forEach((pg) => { try { pg && pg.destroy && pg.destroy(); } catch (e) { /* 忽略 */ } });
    mountedPG = [];

    contentEl.innerHTML =
      '<article class="lesson">' +
      '<header class="lesson-head">' +
      '<div class="eyebrow">WEEK ' + String(l.week).padStart(2, "0") + " · 教程</div>" +
      "<h2>" + esc(l.title) + "</h2>" +
      '<p class="lesson-sub">' + esc(l.sub) + "</p>" +
      '<div class="lesson-meta">' +
      "<span>" + (l.week >= 17 ? "专题篇" : l.week >= 13 ? "进阶篇" : "基础篇") + "</span>" +
      "<span>约 " + l.minutes + " 分钟</span>" +
      "<span>" + l.tags.map((t) => "#" + esc(t)).join(" ") + "</span>" +
      '<span>配套代码：<a href="code.html#week-' + l.week + '">week' + String(l.week).padStart(2, "0") + ".py</a></span>" +
      "</div></header>" +
      '<div class="lesson-body">' + l.html + "</div>" +
      atlasHTML(l.week) +
      quizHTML(Q[id] || []) +
      '<div class="lesson-actions">' +
      '<button class="btn btn-sm" type="button" data-mark>' + (done ? "已读 ✓（点击取消）" : "标记为已读 ✓") + "</button>" +
      '<a class="btn btn-ghost btn-sm" href="path.html#week-' + l.week + '">去路径页安排这周</a>' +
      '<a class="btn btn-ghost btn-sm" href="play.html">打开模型游乐场</a>' +
      "</div>" +
      '<div class="lesson-prev-next">' +
      (prev ? '<a href="#' + prev + '">← ' + esc(L[prev].title) + "</a>" : "<span></span>") +
      (next ? '<a href="#' + next + '">' + esc(L[next].title) + " →</a>" : "<span></span>") +
      "</div></article>";

    renderSide();
    mountLectures();
    mountEmbeds();
    document.title = l.title + " · 教程 · ML Atlas";
    window.scrollTo(0, 0);
  }

  function mountLectures() {
    contentEl.querySelectorAll("[data-lecture]").forEach((el) => {
      const id = el.getAttribute("data-lecture");
      const L = (window.ML_LECTURES || {})[id];
      if (!L) { el.remove(); return; }
      const kb = (L.chars / 1000).toFixed(1);
      el.innerHTML = '<details class="lecture-full"><summary>讲义全文 · 约 ' + kb + ' 千字（点击展开）</summary><div class="lecture-body">' + L.html + "</div></details>";
    });
  }

  function mountEmbeds() {
    contentEl.querySelectorAll("[data-fig]").forEach((el) => {
      const key = el.getAttribute("data-fig");
      if (window.FIG) el.innerHTML = window.FIG(key);
    });
    contentEl.querySelectorAll("[data-play]").forEach((el) => {
      const key = el.getAttribute("data-play");
      const holder = el.querySelector(".embed-mount");
      if (key && holder && window.Playground) {
        try {
          mountedPG.push(window.Playground.mount(holder, key, { compact: true }));
        } catch (e) {
          holder.innerHTML = '<div class="callout">演示加载失败：' + esc(e.message) + "</div>";
        }
      }
    });
  }

  function updateScore(quiz) {
    const items = quiz.querySelectorAll(".quiz-item");
    let answered = 0, correct = 0;
    items.forEach((it) => {
      if (it.dataset.done) {
        answered++;
        if (it.dataset.correct === "1") correct++;
      }
    });
    const el = quiz.querySelector(".quiz-score");
    if (!el) return;
    if (!answered) { el.hidden = true; return; }
    el.hidden = false;
    el.textContent = "已答 " + answered + " / " + items.length + " · 答对 " + correct + " 题" +
      (answered === items.length ? (correct === items.length ? " —— 全对，这周可以过。" : " —— 错的题回正文找答案。") : "");
  }

  contentEl.addEventListener("click", (e) => {
    const opt = e.target.closest(".quiz-opt");
    if (opt) {
      const item = opt.closest(".quiz-item");
      const quiz = opt.closest(".quiz");
      if (!item || !quiz || item.dataset.done) return;
      const qi = Number(item.getAttribute("data-q"));
      const qs = Q[current] || [];
      const q = qs[qi];
      if (!q) return;
      const chosen = Number(opt.getAttribute("data-i"));
      item.dataset.done = "1";
      item.dataset.correct = chosen === q.a ? "1" : "0";
      item.querySelectorAll(".quiz-opt").forEach((b, j) => {
        b.disabled = true;
        if (j === q.a) b.classList.add("ok");
        else if (j === chosen) b.classList.add("bad");
      });
      item.querySelector(".quiz-exp").classList.add("show");
      updateScore(quiz);
      return;
    }
    const mark = e.target.closest("[data-mark]");
    if (mark) {
      const d = readSet();
      if (d[current]) delete d[current]; else d[current] = 1;
      writeSet(d);
      const done = !!d[current];
      mark.textContent = done ? "已读 ✓（点击取消）" : "标记为已读 ✓";
      renderSide();
      return;
    }
  });

  sideEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]");
    if (!b) return;
    go(b.getAttribute("data-go"));
  });

  function go(id) {
    if (!L[id]) return;
    render(id);
    try { history.replaceState(null, "", "#" + id); } catch (err) { location.hash = id; }
  }

  function fromHash() {
    const h = (location.hash || "").replace("#", "");
    if (L[h]) return h;
    const m = h.match(/^week-?(\d{1,2})$/i);
    if (m) {
      const id = "week" + String(Number(m[1])).padStart(2, "0");
      if (L[id]) return id;
    }
    return null;
  }

  window.addEventListener("hashchange", () => {
    const id = fromHash();
    if (id && id !== current) render(id);
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const idx = ids.indexOf(current);
    const nextId = e.key === "ArrowRight" ? ids[idx + 1] : ids[idx - 1];
    if (nextId) { e.preventDefault(); go(nextId); }
  });

  const start = fromHash() || ids.find((id) => !readSet()[id]) || ids[0];
  render(start);
})();
