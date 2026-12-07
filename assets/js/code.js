/* 代码库：侧栏导航、语法着色、复制、下载 */
(function () {
  const M = window.ML;
  const CODE = window.ML_CODE || {};
  const ATLAS = window.ML_ATLAS_CODE || {};
  const ALL = Object.assign({}, CODE, ATLAS);
  const state = { key: "week01" };

  const KW = new Set([
    "def", "class", "import", "from", "as", "return", "if", "elif", "else",
    "for", "while", "in", "not", "and", "or", "is", "None", "True", "False",
    "try", "except", "finally", "with", "lambda", "yield", "pass", "break",
    "continue", "global", "nonlocal", "assert", "raise", "del", "async", "await"
  ]);

  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const wrap = (cls, text) => '<span class="tok-' + cls + '">' + esc(text) + "</span>";

  function highlight(code) {
    const RE_NUM = /\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
    const RE_ID = /[A-Za-z_][A-Za-z0-9_]*/y;
    const lines = code.split("\n");
    let triple = null;

    return lines.map((line) => {
      let out = "";
      let i = 0;
      while (i < line.length) {
        if (triple) {
          const end = line.indexOf(triple, i);
          if (end === -1) { out += wrap("str", line.slice(i)); i = line.length; }
          else { out += wrap("str", line.slice(i, end + 3)); i = end + 3; triple = null; }
          continue;
        }
        const ch = line[i];

        if (ch === "#") { out += wrap("com", line.slice(i)); break; }

        if (line.startsWith('"""', i) || line.startsWith("'''", i)) {
          const q = line.slice(i, i + 3);
          const end = line.indexOf(q, i + 3);
          if (end === -1) { out += wrap("str", line.slice(i)); triple = q; i = line.length; }
          else { out += wrap("str", line.slice(i, end + 3)); i = end + 3; }
          continue;
        }

        if (ch === '"' || ch === "'") {
          let j = i + 1;
          while (j < line.length) {
            if (line[j] === "\\") { j += 2; continue; }
            if (line[j] === ch) { j++; break; }
            j++;
          }
          out += wrap("str", line.slice(i, j));
          i = j;
          continue;
        }

        RE_ID.lastIndex = i;
        let m = RE_ID.exec(line);
        if (m) {
          const word = m[0];
          const rest = line.slice(i + word.length);
          let cls = null;
          if (KW.has(word)) cls = "kw";
          else if (/^\s*\(/.test(rest)) cls = "fn";
          else if (word === "self") cls = "self";
          out += cls ? wrap(cls, word) : esc(word);
          i += word.length;
          continue;
        }

        RE_NUM.lastIndex = i;
        m = RE_NUM.exec(line);
        if (m) { out += wrap("num", m[0]); i += m[0].length; continue; }

        out += esc(ch);
        i++;
      }
      return out;
    }).join("\n");
  }

  function navItems() {
    return M.weeks.map(w => ({
      key: "week" + String(w.n).padStart(2, "0"),
      label: w.title,
      num: String(w.n).padStart(2, "0"),
    })).concat([{ key: "mfg_data", label: "制造业数据生成器", num: "MFG" }]).concat([{ key: "mlkit", label: "公共工具模块", num: "UT" }]).concat(Object.keys(ATLAS).map(k => ({ key: k, label: ATLAS[k].title, num: "图" })));
  }

  function renderNav() {
    const host = document.getElementById("codeNav");
    host.innerHTML = navItems().map(it =>
      '<li><button type="button" data-key="' + it.key + '"><small>' + it.num + "</small><span>" + esc(it.label) + "</span></button></li>"
    ).join("");
    host.querySelectorAll("button").forEach(btn => {
      btn.addEventListener("click", () => select(btn.getAttribute("data-key")));
    });
  }

  function markNav() {
    document.querySelectorAll("#codeNav button").forEach(b => {
      b.setAttribute("aria-current", String(b.getAttribute("data-key") === state.key));
    });
  }

  function select(key) {
    if (!ALL[key]) key = "week01";
    state.key = key;
    const item = ALL[key];
    const isAtlas = key.indexOf("atlas") === 0;
    const ch = isAtlas ? Number(key.slice(5)) : 0;
    const week = M.weeks.find(w => "week" + String(w.n).padStart(2, "0") === key);
    const code = item.code;
    const lineCount = code.split("\n").length;

    document.getElementById("codeTitle").textContent = week ? week.title : (isAtlas ? item.title : (key === "mfg_data" ? "制造业数据生成器" : "mlkit.py · 公共工具"));
    document.getElementById("codeSub").textContent = week ? "第 " + week.n + " 周 · " + week.en
      : (isAtlas ? "199 算法图谱 · 第 " + String(ch).padStart(2, "0") + " 章参考代码" : (key === "mfg_data" ? "贯穿 16 周的注塑质量 / 日报 / 振动合成数据" : "所有脚本共用的打印与绘图工具"));
    document.getElementById("codeFile").textContent = item.file || ("code/atlas/" + String(ch).padStart(2, "0") + ".py");
    document.getElementById("codeLines").textContent = lineCount + " 行";
    document.getElementById("codePre").innerHTML = highlight(code);
    document.getElementById("gutter").innerHTML = Array.from({ length: lineCount }, (_, i) => "<div>" + (i + 1) + "</div>").join("");
    document.getElementById("codeBody").scrollTop = 0;

    const cmd = isAtlas ? "python " + item.file
      : (key === "mlkit" ? "python -c \"import sys; sys.path.append('code'); import mlkit; print('ok')\""
      : "python code/" + item.file);
    document.getElementById("runCmd").textContent = cmd;

    const pathLink = document.getElementById("weekLink");
    const lessonLink = document.getElementById("lessonLink");
    if (isAtlas) {
      pathLink.style.display = "";
      pathLink.href = "algorithms.html#cat-" + ch;
      pathLink.textContent = "在 199 算法图谱中查看第 " + String(ch).padStart(2, "0") + " 章 →";
      if (lessonLink) lessonLink.style.display = "none";
    } else if (week) {
      pathLink.style.display = "";
      pathLink.href = "path.html#week-" + week.n;
      pathLink.textContent = "看第 " + week.n + " 周的任务与自查 →";
      if (lessonLink) {
        lessonLink.style.display = "";
        lessonLink.href = "learn.html#week-" + week.n;
        lessonLink.textContent = "读第 " + week.n + " 周教程 →";
      }
    } else {
      pathLink.style.display = "none";
      if (lessonLink) lessonLink.style.display = "none";
    }

    markNav();
    if (history.replaceState) {
      try { history.replaceState(null, "", "#" + key); } catch (e) { /* file:// 下可能被限制 */ }
    }
    document.title = (week ? "W" + week.n + " · " + week.title : (isAtlas ? item.title : "mlkit")) + " · 代码库 · ML Atlas";
  }

  function copy() {
    const btn = document.getElementById("copyBtn");
    const text = ALL[state.key].code;
    const done = () => {
      const old = btn.textContent;
      btn.textContent = "已复制 ✓";
      setTimeout(() => { btn.textContent = old; }, 1200);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { alert("复制失败，请手动选择代码。"); }
    document.body.removeChild(ta);
  }

  function download() {
    const item = ALL[state.key];
    const blob = new Blob([item.code], { type: "text/x-python;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = item.file;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0);
  }

  function keyFromHash() {
    const h = (location.hash || "").replace("#", "").trim();
    if (ALL[h]) return h;
    const m = h.match(/^week-?(\d{1,2})$/i);
    if (m) {
      const k = "week" + String(Number(m[1])).padStart(2, "0");
      if (ALL[k]) return k;
    }
    const m2 = h.match(/^atlas(\d{1,2})$/i);
    if (m2) {
      const k2 = "atlas" + String(Number(m2[1])).padStart(2, "0");
      if (ALL[k2]) return k2;
    }
    return null;
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderNav();
    select(keyFromHash() || "week01");
    document.getElementById("copyBtn").addEventListener("click", copy);
    document.getElementById("downloadBtn").addEventListener("click", download);
    window.addEventListener("hashchange", () => {
      const k = keyFromHash();
      if (k && k !== state.key) select(k);
    });
  });
})();
