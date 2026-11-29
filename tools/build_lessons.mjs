#!/usr/bin/env node
/* 把 lessons/*.md 编译成 data/lessons.js（离线数据包）
   用法：node tools/build_lessons.mjs
   支持的 Markdown 子集：
   ## 小节 / ### 小标题 / 段落 / - 无序列表 / 1. 有序列表
   > 提示框 / | 表格 | / ```代码块``` / **粗体** / `行内代码`
   [[play:模型key]] 内嵌交互游乐场
*/
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "lessons");

const META = {
  week01: { title: "机器学习是什么", sub: "从「写规则」到「喂数据」：先把问题类型分清，再谈算法。", minutes: 35, tags: ["概念", "监督学习"] },
  week02: { title: "数据处理基本功", sub: "缺失、异常、标准化、泄漏——模型的上限由数据决定。", minutes: 45, tags: ["数据", "预处理"] },
  week03: { title: "线性回归", sub: "模型、损失、优化三件套：从一条直线理解「学习」。", minutes: 45, tags: ["回归", "梯度下降"] },
  week04: { title: "逻辑回归与评估", sub: "概率、阈值、精确率/召回率：模型给分数，人做决策。", minutes: 50, tags: ["分类", "评估"] },
  week05: { title: "树与集成", sub: "决策树、随机森林、梯度提升：表格数据的三板斧。", minutes: 50, tags: ["树", "集成"] },
  week06: { title: "特征工程", sub: "把业务常识翻译成数字，并用消融实验证明每一分来自哪里。", minutes: 50, tags: ["特征", "正则化"] },
  week07: { title: "聚类与降维", sub: "没有标签怎么分组：K-Means 的假设与 PCA 的方差。", minutes: 45, tags: ["无监督", "聚类"] },
  week08: { title: "自然语言入门", sub: "分词、TF-IDF、文本分类基线：先赢过词袋，再谈大模型。", minutes: 45, tags: ["NLP", "文本"] },
  week09: { title: "时间序列入门", sub: "滞后特征、时间切分、基线：不能偷看未来。", minutes: 45, tags: ["时序", "特征"] },
  week10: { title: "端到端实战", sub: "从问题定义到可加载模型：把前九周串成一条线。", minutes: 55, tags: ["实战", "Pipeline"] },
  week11: { title: "模型上线常识", sub: "持久化、漂移与监控：上线是失效的起点。", minutes: 40, tags: ["工程", "监控"] },
  week12: { title: "复盘与路线", sub: "作品集、自查三问、下一阶段的三条路。", minutes: 35, tags: ["复盘", "路线"] },
  week13: { title: "XGBoost 与调参", sub: "从接力纠错到带刹车的接力：学习率、深度、早停怎么联动。", minutes: 55, tags: ["进阶", "集成", "调参"] },
  week14: { title: "预测性维护", sub: "没有坏样本怎么预警：振动特征、z 分数与误报率。", minutes: 55, tags: ["进阶", "异常检测", "时序"] },
  week15: { title: "可解释性与工艺归因", sub: "排列重要性、PDP、SHAP：解释能提假设，实验才能验证。", minutes: 55, tags: ["进阶", "可解释", "因果"] },
  week16: { title: "视觉缺陷检测", sub: "图像即矩阵：卷积、迁移学习与产线节拍的约束。", minutes: 55, tags: ["进阶", "视觉", "深度学习"] },
  week17: { title: "多步时序预测", sub: "递归还是直接：horizon、滚动回测与预测区间。", minutes: 55, tags: ["专题", "时序", "回测"] },
  week18: { title: "因果推断与实验设计", sub: "相关不等于因果：混杂、g-computation、DOE。", minutes: 60, tags: ["专题", "因果", "实验"] },
  week19: { title: "深度学习入门", sub: "神经元、嵌入与反向传播：什么时候值得上 DL。", minutes: 60, tags: ["专题", "神经网络", "表示"] },
  week20: { title: "边缘部署与 MLOps", sub: "延迟预算、量化、注册表与回滚。", minutes: 55, tags: ["专题", "部署", "工程"] }
};

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

function inline(s) {
  // 先转义再处理行内标记，避免把标签当 HTML
  let h = esc(s);
  h = h.replace(/`([^`]+)`/g, (_, c) => "<code>" + c + "</code>");
  h = h.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener">$1</a>');
  return h;
}

function mdToHtml(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let i = 0;
  const flushList = (buf, ordered) => {
    if (!buf.length) return;
    out.push(ordered ? "<ol>" : "<ul>");
    buf.forEach((li) => out.push("<li>" + inline(li) + "</li>"));
    out.push(ordered ? "</ol>" : "</ul>");
  };

  while (i < lines.length) {
    let line = lines[i];

    // 代码块
    if (/^```/.test(line)) {
      const lang = line.slice(3).trim() || "text";
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++; // 跳过结束 ```
      out.push('<pre class="lesson-code" data-lang="' + esc(lang) + '"><code>' + esc(buf.join("\n")) + "</code></pre>");
      continue;
    }

    // 讲义全文折叠区
    const lec = line.match(/^\[\[lecture:([a-z0-9]+)\]\]$/);
    if (lec) {
      out.push('<div class="lecture-embed" data-lecture="' + lec[1] + '"></div>');
      i++;
      continue;
    }

    // 内嵌游乐场
    const play = line.match(/^\[\[play:([a-z0-9]+)\]\]$/);
    if (play) {
      out.push('<div class="lesson-embed" data-play="' + play[1] + '">' +
        '<div class="embed-tag">交互演示 · 拖动参数直接看效果</div>' +
        '<div class="embed-mount"></div></div>');
      i++;
      continue;
    }

    // 漫画对白
    if (/^\[\[say:/.test(line)) {
      const bubbles = [];
      while (i < lines.length) {
        const m2 = lines[i].match(/^\[\[say:([^|\]]+)\|(.+)\]\]$/);
        if (!m2) break;
        bubbles.push({ who: m2[1], text: m2[2] });
        i++;
      }
      out.push('<div class="comic">' + bubbles.map((b, idx) =>
        '<div class="bubble ' + (idx % 2 ? "right" : "left") + '"><b>' + inline(b.who) + "</b>" + inline(b.text) + "</div>"
      ).join("") + "</div>");
      continue;
    }

    // 插图
    const fig = line.match(/^\[\[fig:([a-z0-9]+)\]\]$/);
    if (fig) {
      out.push('<div class="fig-embed" data-fig="' + fig[1] + '"></div>');
      i++;
      continue;
    }

    // 公式块：直接透传（允许 <sub>/<sup> 等行内标签）
    if (/^<div class="formula">/.test(line)) {
      out.push(line);
      i++;
      continue;
    }

    // 标题
    if (/^###\s+/.test(line)) { out.push("<h4>" + inline(line.replace(/^###\s+/, "")) + "</h4>"); i++; continue; }
    if (/^##\s+/.test(line)) { out.push("<h3>" + inline(line.replace(/^##\s+/, "")) + "</h3>"); i++; continue; }

    // 表格
    if (/^\|/.test(line) && i + 1 < lines.length && /^\|[\s:|-]+\|?$/.test(lines[i + 1])) {
      const head = line.replace(/^\||\|$/g, "").split("|").map((c) => inline(c.trim()));
      i += 2;
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) {
        rows.push(lines[i].replace(/^\||\|$/g, "").split("|").map((c) => inline(c.trim())));
        i++;
      }
      out.push("<table><thead><tr>" + head.map((c) => "<th>" + c + "</th>").join("") + "</tr></thead><tbody>" +
        rows.map((r) => "<tr>" + r.map((c) => "<td>" + c + "</td>").join("") + "</tr>").join("") + "</tbody></table>");
      continue;
    }

    // 提示框
    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ""));
      out.push('<aside class="callout">' + inline(buf.join(" ")) + "</aside>");
      continue;
    }

    // 列表
    if (/^[-*]\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) buf.push(lines[i++].replace(/^[-*]\s+/, ""));
      flushList(buf, false);
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) buf.push(lines[i++].replace(/^\d+\.\s+/, ""));
      flushList(buf, true);
      continue;
    }

    // 空行
    if (!line.trim()) { i++; continue; }

    // 段落（合并连续非空行）
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#|>|[-*]\s|\d+\.\s|\||```|\[\[(play|say|fig|lecture))/.test(lines[i])) {
      para.push(lines[i++]);
    }
    out.push("<p>" + inline(para.join(" ")) + "</p>");
  }
  return out.join("\n");
}

const files = readdirSync(dir).filter((f) => /^week\d+\.md$/.test(f)).sort();
const data = {};
let total = 0;
for (const f of files) {
  const id = f.replace(".md", "");
  const md = readFileSync(join(dir, f), "utf8");
  const html = mdToHtml(md);
  const meta = META[id] || { title: id, sub: "", minutes: 30, tags: [] };
  data[id] = Object.assign({ week: Number(id.replace("week", "")) }, meta, { html });
  const plays = (md.match(/\[\[play:/g) || []).length;
  total += md.length;
  console.log(id + ": " + md.length + " 字符, " + plays + " 个内嵌演示, " + html.length + " 字符 HTML");
}

const banner = "/* 由 tools/build_lessons.mjs 从 lessons/*.md 生成，请勿手改 */\n";
writeFileSync(join(root, "data", "lessons.js"), banner + "window.ML_LESSONS = " + JSON.stringify(data, null, 0) + ";\n", "utf8");
console.log("\n已生成 data/lessons.js：" + files.length + " 篇，共 " + Math.round(total / 1000) + " 千字符");
