#!/usr/bin/env node
/* 把《20周机器学习与工业智能制造全量讲义》编译成 data/lectures.js
   用法：node tools/build_lectures.mjs <讲义.md 路径>
   输出：window.ML_LECTURES = { week01: {title, chars, html}, ... } */
import { readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";

const src = process.argv[2] || "C:/Users/fiona/Downloads/20周机器学习与工业智能制造全量讲义.md";
const md = readFileSync(src, "utf8").replace(/\r\n/g, "\n");
const lines = md.split("\n");

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
function inline(s) {
  let h = esc(s);
  h = h.replace(/`([^`]+)`/g, (_, c) => "<code>" + c + "</code>");
  h = h.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  return h;
}

function convert(chunkLines) {
  const out = [];
  let i = 0;
  while (i < chunkLines.length) {
    let line = chunkLines[i];
    if (/^```/.test(line)) {
      const lang = line.slice(3).trim() || "python";
      const buf = [];
      i++;
      while (i < chunkLines.length && !/^```/.test(chunkLines[i])) buf.push(chunkLines[i++]);
      i++;
      out.push('<pre class="lesson-code" data-lang="' + esc(lang) + '"><code>' + esc(buf.join("\n")) + "</code></pre>");
      continue;
    }
    if (/^####\s+/.test(line)) { out.push("<h5>" + inline(line.replace(/^####\s+/, "")) + "</h5>"); i++; continue; }
    if (/^###\s+/.test(line)) { out.push("<h4>" + inline(line.replace(/^###\s+/, "")) + "</h4>"); i++; continue; }
    if (/^##\s+/.test(line)) { out.push("<h3>" + inline(line.replace(/^##\s+/, "")) + "</h3>"); i++; continue; }
    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < chunkLines.length && /^>\s?/.test(chunkLines[i])) buf.push(chunkLines[i++].replace(/^>\s?/, ""));
      out.push('<aside class="callout">' + inline(buf.join(" ")) + "</aside>");
      continue;
    }
    if (/^\|/.test(line) && i + 1 < chunkLines.length && /^\|[\s:|-]+\|?$/.test(chunkLines[i + 1])) {
      const readRow = (l) => l.replace(/^\||\|$/g, "").split("|").map((c) => inline(c.trim()));
      const head = readRow(line);
      i += 2;
      const rows = [];
      while (i < chunkLines.length && /^\|/.test(chunkLines[i])) rows.push(readRow(chunkLines[i++]));
      out.push("<table><thead><tr>" + head.map((c) => "<th>" + c + "</th>").join("") + "</tr></thead><tbody>" +
        rows.map((r) => "<tr>" + r.map((c) => "<td>" + c + "</td>").join("") + "</tr>").join("") + "</tbody></table>");
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      const buf = [];
      while (i < chunkLines.length && /^[-*]\s+/.test(chunkLines[i])) buf.push(chunkLines[i++].replace(/^[-*]\s+/, ""));
      out.push("<ul>" + buf.map((b) => "<li>" + inline(b) + "</li>").join("") + "</ul>");
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const buf = [];
      while (i < chunkLines.length && /^\d+\.\s+/.test(chunkLines[i])) buf.push(chunkLines[i++].replace(/^\d+\.\s+/, ""));
      out.push("<ol>" + buf.map((b) => "<li>" + inline(b) + "</li>").join("") + "</ol>");
      continue;
    }
    if (/^---+$/.test(line.trim())) { i++; continue; }
    if (!line.trim()) { i++; continue; }
    const para = [];
    while (i < chunkLines.length && chunkLines[i].trim() &&
      !/^(#|>|[-*]\s|\d+\.\s|\||```|====|----|=+$|-{3,}$)/.test(chunkLines[i])) {
      para.push(chunkLines[i++]);
    }
    if (para.length) out.push("<p>" + inline(para.join(" ")) + "</p>");
    else i++; // 兜底：跳过无法识别的行，避免死循环
  }
  return out.join("\n");
}

// 以「所属阶段」为锚点切分
const anchors = [];
lines.forEach((l, idx) => { if (/^>\s*\*\*所属阶段\*\*/.test(l.trim())) anchors.push(idx); });
if (anchors.length !== 20) throw new Error("expected 20 weeks, got " + anchors.length);

const data = {};
for (let w = 0; w < anchors.length; w++) {
  const start = anchors[w];
  const end = w + 1 < anchors.length ? anchors[w + 1] : lines.length;
  // 标题：从锚点向上找最后一行含「：」的文本，取最后一段
  let title = "";
  for (let k = start - 1; k >= Math.max(0, start - 8); k--) {
    const m = lines[k].match(/[：:]\s*([^：:]{2,24})\s*$/);
    if (m) { title = m[1].trim(); break; }
  }
  // 正文：跳过两行元信息，去掉开头的分隔线
  let body = lines.slice(start + 2, end);
  while (body.length && !body[0].trim()) body.shift();
  while (body.length && /^---+$/.test(body[0].trim())) body.shift();
  const html = convert(body);
  const id = "week" + String(w + 1).padStart(2, "0");
  data[id] = { title, chars: body.join("\n").length, html };
}

const out = "/* 由 tools/build_lectures.mjs 从 20 周全量讲义生成，勿手改 */\n" +
  "window.ML_LECTURES = " + JSON.stringify(data) + ";\n";
writeFileSync("D:/LIUSHI/机器学习/data/lectures.js", out, "utf8");
console.log("weeks:", Object.keys(data).length, "size KB:", Math.round(out.length / 1024));
Object.entries(data).slice(0, 3).forEach(([k, v]) => console.log(k, v.title, v.chars, "→", v.html.length));
