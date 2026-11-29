/* 12 周路径：渲染、进度、摸底、急救 */
(function () {
  const M = window.ML;
  const P = window.Atlas.Progress;
  const esc = window.Atlas.escapeHTML;

  function renderWeeks() {
    const host = document.getElementById("phaseHost");
    host.innerHTML = M.phases.map((ph, pi) => {
      const weeks = M.weeks.filter(w => w.phase === pi);
      return `
      <section class="phase" id="phase-${pi}">
        <div class="phase-head">
          <span class="tag">${esc(ph.en)} · ${esc(ph.weeks)}</span>
          <h3>${esc(ph.name)}</h3>
        </div>
        <p class="phase-sub">${esc(ph.desc)}</p>
        ${weeks.map(renderWeek).join("")}
      </section>`;
    }).join("");

    host.querySelectorAll(".week-check input").forEach(cb => {
      cb.addEventListener("change", () => {
        const n = Number(cb.value);
        P.set(n, cb.checked);
        const art = cb.closest(".week");
        art.classList.toggle("done", cb.checked);
        updateBar();
      });
    });
  }

  function renderWeek(w) {
    const done = P.isDone(w.n) ? " checked" : "";
    const cls = P.isDone(w.n) ? "week done" : "week";
    return `
    <article class="${cls}" id="week-${w.n}">
      <div class="week-no"><b>${String(w.n).padStart(2, "0")}</b><span>WEEK</span></div>
      <div class="week-body">
        <h4>${esc(w.title)}${w.badge ? `<span class="badge">${esc(w.badge)}</span>` : ""}</h4>
        <p class="week-goal">${esc(w.goal)}</p>
        <div class="week-meta">
          ${w.concepts.map(c => `<span class="chip solid">${esc(c)}</span>`).join("")}
          <span class="chip">⏱ ${esc(w.hours)}</span>
          ${w.math ? `<span class="chip" style="border-color:#d9c48b;color:#8a6a1c">数学补课：${esc(w.math)}</span>` : ""}
        </div>
        <div class="week-project">
          <b>项目 · ${esc(w.project.title)}</b><br>
          ${esc(w.project.detail)}<br>
          <span class="small muted">产出：${esc(w.project.output)}</span>
        </div>
        <details class="self-check">
          <summary>本周自查三问（答不上＝顺延，不跳过）</summary>
          <ol>${w.check.map(q => `<li>${esc(q)}</li>`).join("")}</ol>
        </details>
        <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px 16px">
          <a class="small" href="learn.html#week-${w.n}">读本周教程 →</a>
          <a class="small mono" href="code.html#week-${w.n}">查看本周代码 · ${esc(w.project.file)} →</a>
        </div>
      </div>
      <div class="week-check">
        <input type="checkbox" id="chk-${w.n}" value="${w.n}"${done} aria-label="标记第 ${w.n} 周为已完成">
        <label for="chk-${w.n}" aria-hidden="true">✓</label>
        <span>DONE</span>
      </div>
    </article>`;
  }

  function updateBar() {
    const done = P.count();
    const total = M.weeks.length;
    const pct = Math.round(done / total * 100);
    const bar = document.getElementById("barFill");
    const num = document.getElementById("barNum");
    if (bar) bar.style.width = pct + "%";
    if (num) num.innerHTML = "<b>" + done + "</b> / " + total + " 周 · " + pct + "%";
    document.querySelectorAll(".week-check input").forEach(cb => {
      const isDone = P.isDone(Number(cb.value));
      cb.checked = isDone;
      cb.closest(".week").classList.toggle("done", isDone);
    });
  }

  function mountReset() {
    const btn = document.getElementById("resetProgress");
    if (!btn) return;
    btn.addEventListener("click", () => {
      if (!P.count()) return;
      if (confirm("确定清空 12 周的完成记录吗？只影响本机浏览器里的勾选。")) {
        P.reset();
        updateBar();
      }
    });
  }

  function mountQuiz() {
    const form = document.getElementById("quizForm");
    const out = document.getElementById("quizResult");
    if (!form) return;

    const calc = () => {
      const data = new FormData(form);
      const py = data.get("python"), math = data.get("math"), hrs = data.get("hours");
      if (!py || !math || !hrs) return;
      let weeks = 20, notes = [];
      if (py === "none") { weeks += 4; notes.push("先用 2 周补 Python 基础（列表/字典/函数/pandas），整体拉长到 24–28 周更现实。"); }
      if (math === "weak") { weeks += 2; notes.push("数学别预修：按需补课，卡到哪补到哪，一次 1–2 小时。"); }
      if (hrs === "low") { weeks += 4; notes.push("每周不足 5 小时，建议改成 28 周版本：每周只推进半周内容，但必须保住项目产出。"); }
      if (hrs === "mid") { weeks += 2; }
      if (py === "good" && math === "ok" && hrs === "high") { weeks = 16; notes = ["你的起点适合 20 周：把重点放在第 4–6 周的评估与特征工程，以及 13–16 周的制造业进阶，别在环境上耗时间。"]; }
      const w = Math.min(weeks, 24);
      out.className = "quiz-result show";
      out.innerHTML =
        "<p style='margin:0 0 6px'><b>建议节奏：约 " + w + " 周</b>（每周 6–10 小时，含一个可交付的小项目）</p>" +
        "<p style='margin:0;font-size:14px'>" + esc(notes.join(" ")) + "</p>" +
        "<p style='margin:8px 0 0;font-size:13px' class='muted'>先按这个节奏走 2 周，再回来修正。计划是用来调整的，不是用来供奉的。</p>";
      try { localStorage.setItem("ml-atlas-pace", JSON.stringify({ weeks: w, at: Date.now() })); } catch (e) {}
    };

    form.addEventListener("change", calc);
    const saved = (() => { try { return JSON.parse(localStorage.getItem("ml-atlas-pace")); } catch (e) { return null; } })();
    if (saved && saved.weeks) {
      out.className = "quiz-result show";
      out.innerHTML = "<p style='margin:0'><b>上次测算：约 " + saved.weeks + " 周</b>。重新选择下面三项可以更新。</p>";
    }
  }

  function mountStatic() {
    document.getElementById("mathTableBody").innerHTML = M.mathTable.map(r => `
      <tr><td><b>${esc(r.stuck)}</b></td><td>${esc(r.learn)}</td><td class="mono small">${esc(r.time)}</td></tr>`).join("");

    document.getElementById("rescueHost").innerHTML = M.rescues.map((r, i) => `
      <details class="acc"${i === 0 ? "" : ""}>
        <summary>${esc(r.q)}</summary>
        <div class="acc-body"><p>${esc(r.a)}</p></div>
      </details>`).join("");
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderWeeks();
    mountStatic();
    mountQuiz();
    mountReset();
    updateBar();
    document.addEventListener("progresschange", updateBar);
  });
})();
