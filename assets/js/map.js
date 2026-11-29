/* 知识地图：SVG 渲染、筛选、节点详情 */
(function () {
  const M = window.ML;
  const SVGNS = "http://www.w3.org/2000/svg";
  const COL_W = 184, GAP = 34, PAD_X = 26, TOP = 64, ROW_H = 76, NODE_H = 58, NODE_W = 184;

  const stageById = {};
  M.stages.forEach(s => { stageById[s.id] = s; });
  const nodeById = {};
  M.nodes.forEach(n => { nodeById[n.id] = n; });

  const state = { active: null, stage: "all", query: "", week: 0 };
  const refs = { nodes: {}, edges: [] };

  const svg = document.getElementById("mapSvg");
  const panel = document.getElementById("mapPanel");
  const input = document.getElementById("mapSearch");
  const weekSel = document.getElementById("mapWeek");
  const countEl = document.getElementById("mapCount");

  const el = (tag, attrs) => {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };

  function nodePos(n) {
    return {
      x: PAD_X + n.col * (COL_W + GAP),
      y: TOP + n.row * ROW_H,
      cx: PAD_X + n.col * (COL_W + GAP) + NODE_W / 2,
      cy: TOP + n.row * ROW_H + NODE_H / 2
    };
  }

  function build() {
    const totalW = PAD_X * 2 + 6 * COL_W + 5 * GAP;
    const totalH = TOP + 7 * ROW_H + NODE_H + 26;
    svg.setAttribute("viewBox", "0 0 " + totalW + " " + totalH);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "机器学习概念地图，共六个阶段");

    // 列背景与标题
    M.stages.forEach((s, i) => {
      const x = PAD_X + i * (COL_W + GAP);
      const g = el("g", {});
      g.appendChild(el("rect", {
        x: x - 8, y: 46, width: COL_W + 16, height: totalH - 66,
        rx: 12, fill: i % 2 ? "rgba(255,255,255,.018)" : "rgba(255,255,255,.035)"
      }));
      const label = el("text", { x: x, y: 34, class: "map-stage-label" });
      label.textContent = s.num + "  " + s.name.toUpperCase();
      g.appendChild(label);
      const en = el("text", { x: x + COL_W, y: 34, class: "map-stage-label", "text-anchor": "end", opacity: ".55" });
      en.textContent = s.weeks;
      g.appendChild(en);
      svg.appendChild(g);
    });

    // 连线（先画，压在节点下面）
    const edgeLayer = el("g", {});
    svg.appendChild(edgeLayer);

    M.edges.forEach(([a, b]) => {
      const A = nodeById[a], B = nodeById[b];
      if (!A || !B) return;
      const pa = nodePos(A), pb = nodePos(B);
      let d;
      if (A.col === B.col) {
        if (Math.abs(A.row - B.row) === 1) {
          const dir = B.row > A.row ? 1 : -1;
          const y1 = pa.cy + dir * (NODE_H / 2 - 6);
          const y2 = pb.cy - dir * (NODE_H / 2 - 6);
          d = "M" + pa.cx + " " + y1 + " L" + pb.cx + " " + y2;
        } else {
          // 跨行：从右边缘绕行
          const off = NODE_W + 10 + (refs.edges.length % 2) * 8;
          const x1 = pa.x + NODE_W - 6, x2 = pb.x + NODE_W - 6;
          const cx = pa.x + off;
          d = "M" + x1 + " " + pa.cy + " C" + cx + " " + pa.cy + " " + cx + " " + pb.cy + " " + x2 + " " + pb.cy;
        }
      } else {
        const forward = B.col > A.col;
        const x1 = forward ? pa.x + NODE_W : pa.x;
        const x2 = forward ? pb.x : pb.x + NODE_W;
        const mid = (x1 + x2) / 2;
        d = "M" + x1 + " " + pa.cy + " C" + mid + " " + pa.cy + " " + mid + " " + pb.cy + " " + x2 + " " + pb.cy;
      }
      const p = el("path", { d: d, class: "map-edge", "data-a": a, "data-b": b });
      edgeLayer.appendChild(p);
      refs.edges.push({ a, b, el: p });
    });

    // 节点
    M.nodes.forEach(n => {
      const { x, y } = nodePos(n);
      const stage = stageById[n.stage];
      const g = el("g", {
        class: "map-node", tabindex: "0", role: "button",
        "aria-label": n.title + "，" + n.en + "，按回车查看详情",
        "data-id": n.id, transform: "translate(" + x + "," + y + ")"
      });

      g.appendChild(el("rect", { class: "node-bg", width: NODE_W, height: NODE_H, rx: 9 }));
      g.appendChild(el("rect", {
        x: 0, y: 10, width: 3, height: NODE_H - 20, rx: 1.5,
        fill: stage.color, opacity: ".95"
      }));

      const title = el("text", { x: 15, y: 25, class: "node-title" });
      title.textContent = n.title.length > 14 ? n.title.slice(0, 13) + "…" : n.title;
      g.appendChild(title);

      const sub = el("text", { x: 15, y: 42, class: "node-sub" });
      sub.textContent = n.en.length > 24 ? n.en.slice(0, 23) + "…" : n.en;
      g.appendChild(sub);

      g.addEventListener("click", () => select(n.id, true));
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(n.id, true); }
      });
      g.addEventListener("mouseenter", () => hoverEdge(n.id, true));
      g.addEventListener("mouseleave", () => hoverEdge(n.id, false));

      svg.appendChild(g);
      refs.nodes[n.id] = g;
    });
  }

  function hoverEdge(id, on) {
    if (state.active) return;
    refs.edges.forEach(e => {
      if (on && (e.a === id || e.b === id)) e.el.classList.add("is-hot");
      else e.el.classList.remove("is-hot");
    });
    if (on) {
      M.nodes.forEach(n => {
        const g = refs.nodes[n.id];
        g.classList.toggle("is-dim", n.id !== id && !(M.edges.some(([a, b]) => (a === id && b === n.id) || (b === id && a === n.id))));
      });
    } else {
      applyFilter();
    }
  }

  function match(n) {
    if (state.stage !== "all" && n.stage !== state.stage) return false;
    if (state.week) {
      const set = M.weekNodes[state.week] || [];
      if (!set.includes(n.id)) return false;
    }
    const q = state.query.trim().toLowerCase();
    if (q) {
      const hay = (n.title + " " + n.en + " " + n.desc + " " + n.when).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function applyFilter() {
    const matched = new Set(M.nodes.filter(match).map(n => n.id));
    const anyFilter = state.stage !== "all" || state.week || state.query.trim();
    const act = state.active;

    M.nodes.forEach(n => {
      const g = refs.nodes[n.id];
      const isMatch = matched.has(n.id);
      let dim = false;
      if (act) {
        const neighbor = n.id === act || M.edges.some(([a, b]) => (a === act && b === n.id) || (b === act && a === n.id));
        dim = !neighbor;
      } else if (anyFilter) {
        dim = !isMatch;
      }
      g.classList.toggle("is-dim", dim);
      g.classList.toggle("is-match", anyFilter && isMatch && !act);
      g.classList.toggle("is-active", n.id === act);
    });

    refs.edges.forEach(e => {
      const hot = act ? (e.a === act || e.b === act) : false;
      e.el.classList.toggle("is-hot", !!hot);
      e.el.classList.toggle("is-dim", anyFilter && !act && !(matched.has(e.a) && matched.has(e.b)));
    });

    const shown = act ? 1 : matched.size;
    if (countEl) countEl.textContent = act ? "" : shown + " / " + M.nodes.length + " 个概念";
  }

  function renderPanel(n) {
    const stage = stageById[n.stage];
    const det = (window.ML_NODE_DETAILS || {})[n.id] || {};
    const rel = (n.rel || []).map(id => nodeById[id]).filter(Boolean);
    const weeks = (n.w || []).map(w => "第 " + w + " 周").join(" · ");
    const firstWeek = (n.w && n.w[0]) || 1;
    const esc = escapeHTML;
    const sec = (title, body) => (body ? "<h4>" + title + "</h4>" + body : "");

    const formal = (det.formal ? "<p>" + esc(det.formal) + "</p>" : "") +
      (det.formula ? '<div class="formula-mini">' + esc(det.formula) + "</div>" : "");
    const io = det.io
      ? '<div class="io-grid">' +
        '<div class="io"><b>输入</b><span>' + esc(det.io.input) + "</span></div>" +
        '<div class="io"><b>输出</b><span>' + esc(det.io.output) + "</span></div></div>"
      : "";
    const chips = (arr) => (arr && arr.length ? '<div class="chips-inline">' + arr.map(x => "<span>" + esc(x) + "</span>").join("") + "</div>" : "");
    const steps = det.steps && det.steps.length
      ? '<ol class="steps">' + det.steps.map(s => "<li>" + esc(s) + "</li>").join("") + "</ol>"
      : "";

    panel.innerHTML =
      '<div class="eyebrow" style="color:' + stage.color + '">' + stage.num + " · " + stage.name + "</div>" +
      "<h3>" + esc(n.title) + "</h3>" +
      '<div class="en">' + esc(n.en) + "</div>" +
      (weeks ? '<span class="week-tag">' + weeks + "</span>" : "") +
      "<h4>一句话</h4><p>" + esc(n.desc) + "</p>" +
      sec("通俗解释", det.plain ? '<p class="plain">' + esc(det.plain) + "</p>" : "") +
      sec("正式原理", formal) +
      sec("输入 / 输出", io) +
      sec("关键参数", chips(det.params)) +
      sec("算法步骤", steps) +
      sec("常用指标", chips(det.metrics)) +
      "<h4>什么时候用它</h4><p>" + esc(n.when) + "</p>" +
      "<h4>最容易踩的坑</h4><p>" + esc(n.trap) + "</p>" +
      (rel.length ? '<h4>相关概念</h4><div class="related">' + rel.map(r => '<button type="button" data-goto="' + r.id + '">' + esc(r.title) + "</button>").join("") + "</div>" : "") +
      '<div style="margin-top:20px;display:flex;flex-wrap:wrap;gap:10px 18px">' +
      '<a class="detail-link" href="path.html#week-' + firstWeek + '">去第 ' + firstWeek + " 周实践 →</a>" +
      '<a class="detail-link" href="learn.html#week-' + firstWeek + '">读对应教程 →</a>' +
      "</div>";

    panel.scrollTop = 0;
    panel.querySelectorAll("[data-goto]").forEach(btn => {
      btn.addEventListener("click", () => select(btn.getAttribute("data-goto"), true));
    });
  }

  function renderEmpty() {
    panel.innerHTML =
      '<div class="eyebrow" style="color:#e0b25a">CONCEPT MAP</div>' +
      "<h3>点一个节点</h3>" +
      '<div class="en">39 NODES · 6 STAGES</div>' +
      '<p class="empty">每个节点都回答三件事：它是什么、什么时候该用它、最容易踩的坑是什么。<br><br>' +
      "也可以先用上方的阶段筛选，或按「第几周」高亮当周要掌握的概念。<br><br>" +
      "地图不是用来背的，是用来在做项目时定位的：卡住时回到这里，问自己「我的问题落在哪一格」。</p>";
  }

  function select(id, scroll) {
    state.active = state.active === id ? null : id;
    if (state.active) {
      renderPanel(nodeById[id]);
      if (window.history && history.replaceState) {
        try {
          history.replaceState(null, "", "?node=" + id + (state.week ? "&week=" + state.week : ""));
        } catch (e) { /* file:// 下可能被限制，忽略 */ }
      }
      if (scroll && window.innerWidth < 1080) {
        panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    } else {
      renderEmpty();
    }
    applyFilter();
  }
  window.__mapSelect = select;   // 调试钩子：window.__mapSelect("linreg")

  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function buildFilters() {
    const wrap = document.getElementById("mapFilters");
    const opts = [{ id: "all", name: "全部" }].concat(M.stages);
    wrap.innerHTML = opts.map(s =>
      '<button type="button" class="chip" data-stage="' + s.id + '" aria-pressed="' + (s.id === "all") + '">' +
      (s.id === "all" ? "" : '<i style="width:7px;height:7px;border-radius:2px;background:' + s.color + ';display:inline-block"></i>') +
      escapeHTML(s.name) + "</button>"
    ).join("");

    wrap.querySelectorAll("[data-stage]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.stage = btn.getAttribute("data-stage");
        state.active = null;
        renderEmpty();
        wrap.querySelectorAll("[data-stage]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
        applyFilter();
      });
    });
  }

  function buildWeekSelect() {
    weekSel.innerHTML = '<option value="0">不按周筛选</option>' +
      M.weeks.map(w => '<option value="' + w.n + '">第 ' + w.n + " 周 · " + escapeHTML(w.title) + "</option>").join("");
    weekSel.addEventListener("change", () => {
      state.week = Number(weekSel.value) || 0;
      state.active = null;
      renderEmpty();
      applyFilter();
      if (state.week) {
        const ids = M.weekNodes[state.week] || [];
        const w = M.weeks[state.week - 1];
        panel.innerHTML =
          '<div class="eyebrow" style="color:#e0b25a">WEEK ' + state.week + "</div>" +
          "<h3>第 " + state.week + " 周 · " + escapeHTML(w.title) + "</h3>" +
          '<div class="en">' + escapeHTML(w.en) + "</div>" +
          "<h4>本周要拿下的概念</h4><p>" + ids.map(id => escapeHTML(nodeById[id].title)).join(" · ") + "</p>" +
          "<h4>本周产出</h4><p>" + escapeHTML(w.project.output) + "</p>" +
          '<div style="margin-top:20px"><a class="detail-link" href="path.html#week-' + state.week + '">看本周任务 →</a></div>';
      }
    });
  }

  function buildSignals() {
    const tbody = document.querySelector("#signalTable tbody");
    tbody.innerHTML = M.signals.map(s => {
      const n = nodeById[s.node];
      return '<tr data-node="' + s.node + '" tabindex="0">' +
        "<td>" + escapeHTML(s.signal) + "</td>" +
        '<td><b style="color:' + stageById[n.stage].color + '">' + escapeHTML(s.method) + "</b></td>" +
        '<td class="small muted">' + escapeHTML(stageById[n.stage].name) + "</td>" +
        '<td class="small mono" style="color:var(--teal)">查看 →</td></tr>';
    }).join("");

    tbody.querySelectorAll("tr").forEach(tr => {
      const go = () => {
        const id = tr.getAttribute("data-node");
        state.active = null;
        state.stage = "all";
        state.week = 0;
        weekSel.value = "0";
        document.querySelectorAll("[data-stage]").forEach(b => b.setAttribute("aria-pressed", String(b.getAttribute("data-stage") === "all")));
        select(id, true);
        document.querySelector(".map-shell").scrollIntoView({ behavior: "smooth", block: "start" });
      };
      tr.addEventListener("click", go);
      tr.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
  }

  function init() {
    build();
    buildFilters();
    buildWeekSelect();
    buildSignals();
    renderEmpty();

    const params = new URLSearchParams(location.search);
    if (params.get("stage")) {
      const s = params.get("stage");
      if (stageById[s]) {
        state.stage = s;
        document.querySelectorAll("[data-stage]").forEach(b => b.setAttribute("aria-pressed", String(b.getAttribute("data-stage") === s)));
      }
    }
    if (params.get("week")) {
      state.week = Number(params.get("week")) || 0;
      weekSel.value = String(state.week);
    }
    if (params.get("node") && nodeById[params.get("node")]) {
      state.active = params.get("node");
      renderPanel(nodeById[state.active]);
    }
    applyFilter();

    let t;
    input.addEventListener("input", () => {
      clearTimeout(t);
      t = setTimeout(() => {
        state.query = input.value;
        state.active = null;
        renderEmpty();
        applyFilter();
      }, 120);
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
