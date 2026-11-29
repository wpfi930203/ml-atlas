/* 9 大谱系 · 42 模型图鉴：点击卡片打开详情弹层（对标 9_42.html 的交互）
   依赖 window.ML_ATLAS_MODELS（data/model-atlas.js） */
(function () {
  "use strict";
  const DATA = window.ML_ATLAS_MODELS;
  const root = document.getElementById("atlasRoot");
  if (!DATA || !root) return;

  const { lineages, models, overviewSvg } = DATA;
  const total = models.length;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const linById = Object.fromEntries(lineages.map((l) => [l.id, l]));
  const state = { lineage: "all", q: "", list: models.slice(), modal: -1 };

  /* ---------- 顶部：总览图 + 光谱 + 图例 + 筛选 ---------- */
  const spectrum = lineages.map((l) => {
    const n = models.filter((m) => m.lineage === l.id).length;
    return '<button type="button" class="spectrum-seg" data-lineage="' + l.id + '" title="' + esc(l.name) + " · " + n +
      ' 个" style="width:' + ((n / total) * 100).toFixed(2) + "%;background:" + l.color + '" aria-label="' + esc(l.name) + " " + n + ' 个模型"></button>';
  }).join("");
  const legend = lineages.map((l) => {
    const n = models.filter((m) => m.lineage === l.id).length;
    return '<span><i style="background:' + l.color + '"></i>' + esc(l.shortName) + " · " + n + "</span>";
  }).join("");
  const chips = ['<button type="button" class="chip" data-f="all" aria-pressed="true">全部 ' + total + "</button>"]
    .concat(lineages.map((l) => '<button type="button" class="chip" data-f="' + l.id + '" aria-pressed="false"><i style="width:7px;height:7px;border-radius:2px;background:' +
      l.color + ';display:inline-block;margin-right:4px"></i>' + esc(l.shortName) + "</button>")).join("");

  root.innerHTML =
    (overviewSvg ? '<div class="atlas-overview">' + overviewSvg + "</div>" : "") +
    '<div class="atlas-spectrum" role="img" aria-label="9 个谱系的模型数量占比">' + spectrum + "</div>" +
    '<div class="atlas-legend">' + legend + "</div>" +
    '<div class="atlas-toolbar"><div class="atlas-chips">' + chips + "</div>" +
    '<div class="atlas-search"><input id="atlasSearch" type="search" placeholder="搜模型 / 谱系 / 任务…" autocomplete="off">' +
    '<span class="atlas-count" id="atlasCount"></span></div></div>' +
    '<div class="atlas-grid" id="atlasGrid"></div>';

  const grid = document.getElementById("atlasGrid");
  const countEl = document.getElementById("atlasCount");
  const searchEl = document.getElementById("atlasSearch");

  /* ---------- 详情弹层 ---------- */
  const modal = document.createElement("div");
  modal.className = "atlas-modal";
  modal.hidden = true;
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.innerHTML =
    '<div class="atlas-modal-backdrop" data-close></div>' +
    '<div class="atlas-modal-panel" role="document">' +
    '<div class="atlas-modal-head">' +
    '<div><div class="atlas-modal-badges" id="amBadges"></div>' +
    '<h3 id="amTitle"></h3><p class="atlas-modal-en" id="amEn"></p></div>' +
    '<button type="button" class="atlas-modal-close" data-close aria-label="关闭">×</button></div>' +
    '<div class="atlas-modal-body">' +
    '<div class="atlas-modal-fig" id="amFig"></div>' +
    '<p class="atlas-modal-cap" id="amCap"></p>' +
    '<div class="atlas-modal-sec"><b>正式原理</b><p id="amFormal"></p></div>' +
    '<div class="atlas-modal-sec"><b>通俗解释</b><p id="amCasual"></p></div>' +
    '<div class="atlas-modal-sec"><b>典型应用</b><div class="atlas-tags" id="amApps"></div></div>' +
    '<div class="atlas-modal-sec atlas-proscons"><div><b>优点</b><p id="amPros"></p></div><div><b>局限</b><p id="amCons"></p></div></div>' +
    '<div class="atlas-modal-sec" id="amCmpSec"><b>与相近模型对比</b><p id="amCmp"></p></div>' +
    "</div>" +
    '<div class="atlas-modal-foot">' +
    '<button type="button" class="btn btn-sm btn-ghost" data-step="-1">← 上一个</button>' +
    '<span class="atlas-modal-index" id="amIndex"></span>' +
    '<button type="button" class="btn btn-sm btn-ghost" data-step="1">下一个 →</button>' +
    "</div></div>";
  document.body.appendChild(modal);

  const $ = (id) => document.getElementById(id);

  function openAt(i) {
    if (!state.list.length) return;
    state.modal = (i + state.list.length) % state.list.length;
    const m = state.list[state.modal];
    const lin = linById[m.lineage] || {};
    $("amBadges").innerHTML =
      '<span class="atlas-dot" style="background:' + (lin.color || "#999") + '"></span>' +
      '<span class="atlas-lin">' + esc(lin.shortName || "") + "</span>" +
      '<span class="atlas-paradigm">' + esc(m.paradigm || "") + "</span>" +
      (m.tasks || []).map((t) => '<span class="atlas-task">' + esc(t) + "</span>").join("");
    $("amTitle").textContent = m.name;
    $("amEn").textContent = m.enName || "";
    $("amFig").innerHTML = m.svg || "";
    $("amCap").textContent = m.caption || "";
    $("amFormal").textContent = m.formal || "";
    $("amCasual").textContent = m.casual || "";
    $("amApps").innerHTML = (m.apps || []).map((a) => "<span>" + esc(a) + "</span>").join("");
    $("amPros").textContent = m.pros || "";
    $("amCons").textContent = m.cons || "";
    $("amCmp").textContent = m.compare || "";
    $("amCmpSec").style.display = m.compare ? "" : "none";
    $("amIndex").textContent = (state.modal + 1) + " / " + state.list.length;
    modal.hidden = false;
    document.body.classList.add("atlas-lock");
    modal.querySelector(".atlas-modal-close").focus();
    modal.querySelector(".atlas-modal-panel").scrollTop = 0;
  }
  function closeModal() {
    modal.hidden = true;
    state.modal = -1;
    document.body.classList.remove("atlas-lock");
  }

  /* ---------- 卡片与筛选 ---------- */
  function card(m, i) {
    const lin = linById[m.lineage] || {};
    const tags = (m.tasks || []).slice(0, 4).map((t) => "<span>" + esc(t) + "</span>").join("");
    return '<article class="atlas-card" data-idx="' + i + '" tabindex="0" role="button" aria-label="查看 ' + esc(m.name) +
      ' 的详细原理" style="border-top-color:' + (lin.color || "#999") + '">' +
      '<div class="atlas-card-head"><span class="atlas-dot" style="background:' + (lin.color || "#999") + '"></span>' +
      '<span class="atlas-lin">' + esc(lin.shortName || "") + "</span>" +
      '<span class="atlas-paradigm">' + esc(m.paradigm || "") + "</span></div>" +
      "<h3>" + esc(m.name) + "</h3>" +
      '<div class="atlas-en">' + esc(m.enName) + "</div>" +
      '<p class="atlas-cap">' + esc(m.caption) + "</p>" +
      '<div class="atlas-tags">' + tags + "</div>" +
      (m.svg ? '<div class="atlas-fig">' + m.svg + "</div>" : "") +
      '<div class="atlas-more">点击查看详解 <span aria-hidden="true">→</span></div></article>';
  }

  function render() {
    const q = state.q.trim().toLowerCase();
    state.list = models.filter((m) => {
      if (state.lineage !== "all" && m.lineage !== state.lineage) return false;
      if (!q) return true;
      const lin = linById[m.lineage] || {};
      return [m.name, m.enName, m.caption, m.formal, m.casual, (m.tasks || []).join(" "), lin.name, lin.shortName]
        .join(" ").toLowerCase().indexOf(q) >= 0;
    });
    grid.innerHTML = state.list.length ? state.list.map(card).join("")
      : '<div class="atlas-empty">没有匹配的模型。换个关键词，或点「全部」。</div>';
    countEl.textContent = "显示 " + state.list.length + " / " + total;
    document.querySelectorAll(".atlas-chips .chip").forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-f") === state.lineage)));
    document.querySelectorAll(".spectrum-seg").forEach((b) => {
      b.style.opacity = state.lineage === "all" || b.getAttribute("data-lineage") === state.lineage ? "1" : ".35";
    });
  }

  root.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-f]");
    if (chip) { state.lineage = chip.getAttribute("data-f"); render(); return; }
    const seg = e.target.closest("[data-lineage]");
    if (seg) { state.lineage = seg.getAttribute("data-lineage"); render(); return; }
    const cardEl = e.target.closest(".atlas-card");
    if (cardEl) openAt(Number(cardEl.getAttribute("data-idx")));
  });
  root.addEventListener("keydown", (e) => {
    const cardEl = e.target.closest(".atlas-card");
    if (cardEl && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openAt(Number(cardEl.getAttribute("data-idx"))); }
  });
  searchEl.addEventListener("input", () => { state.q = searchEl.value; render(); });

  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) { closeModal(); return; }
    const step = e.target.closest("[data-step]");
    if (step) openAt(state.modal + Number(step.getAttribute("data-step")));
  });
  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") closeModal();
    else if (e.key === "ArrowLeft") openAt(state.modal - 1);
    else if (e.key === "ArrowRight") openAt(state.modal + 1);
  });

  render();
})();
