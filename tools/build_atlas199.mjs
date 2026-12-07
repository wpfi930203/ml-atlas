#!/usr/bin/env node
/* 把 199 算法图谱资料包编译进站点：
   - data/algorithms.js   （catalog.json → window.ML_CATALOG_199）
   - data/atlas-docs.js   （docs/*.md → window.ML_ATLAS_DOCS，按分类 id）
   - data/atlas-code.js   （code/*.py → window.ML_ATLAS_CODE，按分类 id）
   - assets/js/pg199.js   （playground.js 原样拷贝，window.PlaygroundEngine）
   用法：node tools/build_atlas199.mjs <资料包目录> */
import { readFileSync, writeFileSync, readdirSync, copyFileSync } from "node:fs";

const SRC = process.argv[2] || "C:/Users/fiona/Downloads/ML_Knowledge_Atlas_199_Algorithms/ML_Knowledge_Atlas_199";
const ROOT = "D:/LIUSHI/机器学习";

const catalog = JSON.parse(readFileSync(SRC + "/catalog.json", "utf8"));
writeFileSync(ROOT + "/data/algorithms.js",
  "/* 由 tools/build_atlas199.mjs 生成：21 支 · 199 项 */\nwindow.ML_CATALOG_199 = " + JSON.stringify(catalog) + ";\n", "utf8");

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
function inline(s) {
  let h = esc(s);
  h = h.replace(/`([^`]+)`/g, (_, c) => "<code>" + c + "</code>");
  h = h.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  h = h.replace(/\$([^$]+)\$/g, (_, c) => "<em>" + c + "</em>");
  return h;
}
function mdToHtml(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) {
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      out.push('<pre class="lesson-code" data-lang="python"><code>' + esc(buf.join("\n")) + "</code></pre>");
      continue;
    }
    if (/^###\s+/.test(line)) { out.push("<h4>" + inline(line.replace(/^###\s+/, "")) + "</h4>"); i++; continue; }
    if (/^##\s+/.test(line)) { out.push("<h3>" + inline(line.replace(/^##\s+/, "")) + "</h3>"); i++; continue; }
    if (/^#\s+/.test(line)) { out.push("<h3>" + inline(line.replace(/^#\s+/, "")) + "</h3>"); i++; continue; }
    if (/^[-*]\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) buf.push(lines[i++].replace(/^[-*]\s+/, ""));
      out.push("<ul>" + buf.map((b) => "<li>" + inline(b) + "</li>").join("") + "</ul>");
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) buf.push(lines[i++].replace(/^\d+\.\s+/, ""));
      out.push("<ol>" + buf.map((b) => "<li>" + inline(b) + "</li>").join("") + "</ol>");
      continue;
    }
    if (!line.trim()) { i++; continue; }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#|[-*]\s|\d+\.\s|```)/.test(lines[i])) para.push(lines[i++]);
    if (para.length) out.push("<p>" + inline(para.join(" ")) + "</p>");
    else i++;
  }
  return out.join("\n");
}

const docs = {};
readdirSync(SRC + "/docs").filter((f) => f.endsWith(".md")).forEach((f) => {
  const id = f.match(/^(\d+)/)[1];
  docs[id] = mdToHtml(readFileSync(SRC + "/docs/" + f, "utf8"));
});
writeFileSync(ROOT + "/data/atlas-docs.js",
  "/* 21 章完整教材（HTML） */\nwindow.ML_ATLAS_DOCS = " + JSON.stringify(docs) + ";\n", "utf8");

const code = {};
readdirSync(SRC + "/code").filter((f) => f.endsWith(".py")).forEach((f) => {
  const id = f.match(/^(\d+)/)[1];
  const name = f.replace(/^\d+_/, "").replace(/\.py$/, "");
  code["atlas" + id] = { title: String(Number(id)).padStart(2, "0") + " " + name, code: readFileSync(SRC + "/code/" + f, "utf8") };
});
writeFileSync(ROOT + "/data/atlas-code.js",
  "/* 21 章算法参考代码（window.ML_ATLAS_CODE） */\nwindow.ML_ATLAS_CODE = " + JSON.stringify(code) + ";\n", "utf8");

copyFileSync(SRC + "/web/playground.js", ROOT + "/assets/js/pg199.js");

console.log("catalog:", catalog.length, "categories");
console.log("docs:", Object.keys(docs).length, "html KB:", Math.round(JSON.stringify(docs).length / 1024));
console.log("code:", Object.keys(code).length, "KB:", Math.round(JSON.stringify(code).length / 1024));
