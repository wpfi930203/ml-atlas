/* 全站共用：进度存储、导航、小工具 */
(function () {
  const KEY = "ml-atlas-progress-v1";

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch (e) { return {}; }
  }
  function write(obj) {
    try { localStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) { /* 隐私模式下静默失败 */ }
  }

  const Progress = {
    all() { return read(); },
    isDone(n) { return !!read()[n]; },
    set(n, done) {
      const d = read();
      if (done) d[n] = 1; else delete d[n];
      write(d);
      document.dispatchEvent(new CustomEvent("progresschange", { detail: { done: Object.keys(d).length } }));
      return Object.keys(d).length;
    },
    count() { return Object.keys(read()).length; },
    reset() { write({}); document.dispatchEvent(new CustomEvent("progresschange", { detail: { done: 0 } })); }
  };

  function ringHTML(done, total) {
    const r = 10, c = 2 * Math.PI * r;
    const pct = total ? done / total : 0;
    return (
      '<svg class="ring" viewBox="0 0 26 26" aria-hidden="true">' +
      '<circle cx="13" cy="13" r="' + r + '" fill="none" stroke="rgba(26,34,44,.15)" stroke-width="3"/>' +
      '<circle cx="13" cy="13" r="' + r + '" fill="none" stroke="#bf4f28" stroke-width="3" stroke-linecap="round" ' +
      'stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + (c * (1 - pct)).toFixed(2) + '" transform="rotate(-90 13 13)"/>' +
      "</svg>"
    );
  }

  function mountNav() {
    const holder = document.querySelector("[data-nav-progress]");
    if (!holder) return;
    const total = window.ML ? window.ML.weeks.length : 12;
    const render = () => {
      const done = Progress.count();
      holder.innerHTML = ringHTML(done, total) + "<span><b>" + done + "</b> / " + total + " 周</span>";
      holder.setAttribute("title", "已完成 " + done + " 周，共 " + total + " 周");
    };
    render();
    document.addEventListener("progresschange", render);
  }

  function mountNavToggle() {
    const btn = document.querySelector(".nav-toggle");
    const links = document.querySelector(".nav-links");
    if (!btn || !links) return;
    btn.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        links.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  function markCurrent() {
    const here = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-links a").forEach((a) => {
      const href = a.getAttribute("href") || "";
      if (href === here || (here === "index.html" && href === "./")) a.setAttribute("aria-current", "page");
    });
  }

  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  document.addEventListener("DOMContentLoaded", () => {
    mountNav();
    mountNavToggle();
    markCurrent();
    const y = document.querySelector("[data-year]");
    if (y) y.textContent = new Date().getFullYear();
  });

  window.Atlas = { Progress, escapeHTML, ringHTML };
})();
