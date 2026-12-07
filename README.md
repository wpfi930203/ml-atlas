# ML Atlas · 机器学习学习地图（制造业版）

> 在线访问：<https://wpfi930203.github.io/ml-atlas/> ｜ 源码：<https://github.com/wpfi930203/ml-atlas>

一套可以离线运行的静态学习站：**基础概念页 + 20 周教程 + 10 个浏览器可运行模型 + 39 个概念地图 + 20 份制造业实战代码**。

核心主张：**先有地图，再进森林；先能跑，再能用。** 学机器学习最怕的不是数学难，而是学了一堆算法，却不知道谁在何时上场。每个概念都应该挂在「任务类型 × 数据形态」的坐标上，并且落在一个真实的制造业场景里。

---

## 快速开始

### 1. 看网页（零安装）

双击 `index.html` 即可。所有页面都是纯静态 HTML/CSS/JS，**没有 CDN、没有后端、不联网也能用**（参考页的外链除外）。

| 页面 | 内容 |
|---|---|
| `index.html` | 方法论、三种起点、从读到做的入口 |
| `basics.html` | **基础概念**：监督/无监督/半监督/自监督/强化，回归/分类/聚类，20 个高频词各配车间例子 |
| `learn.html` | **20 篇完整教程**：漫画对白 + 概念卡插图 + 正式定义 + 手算 + 车间数据 + 深入一层 + 自测 |
| `play.html` | **10 个模型游乐场**：在线训练、调参、实时看边界与指标 |
| `algorithms.html` | **199 算法图谱**：左侧 12 支方法与工具、右侧 9 支模型与算法；每条含正式教材、通俗解释、Canvas 交互试验场、Python 参考代码，并标出对应周次、可跳转站内游乐场与代码库 |
| `map.html` | 39 个概念的知识地图（点开看通俗解释、正式原理、输入/输出、步骤）+ **9 大谱系 × 42 模型图鉴**（每张卡片配原理 SVG，点击弹出大图与正式/通俗/应用/优劣/对比，可筛选、可搜索） |
| `path.html` | 20 周路径（基础 12 + 进阶 4 + 专题 4）、进度勾选、摸底测算、弃坑急救 |
| `lab.html` | 过拟合 / 梯度下降 / K-Means / 阈值指标 4 个概念实验 |
| `code.html` | 18 个 Python 文件的浏览器查看、复制、下载 |
| `refs.html` | GitHub 开源参考：课程 / 从零实现 / 可视化 / MLOps / 制造业专题 |

> 进度、已读标记与摸底结果只存在浏览器的 `localStorage` 里，不上传任何数据。

### 2. 跑代码

```bash
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
python code/mfg_data.py            # 先生成贯穿全教程的制造业数据
python code/week01_what_is_ml.py
```

一次跑完全部 20 周：

```bash
# Windows PowerShell
Get-ChildItem code/week*.py | ForEach-Object { python $_.FullName }

# macOS / Linux
for f in code/week*.py; do python "$f"; done
```

脚本会把图表与报告写到 `code/outputs/`。没有安装 matplotlib 也能跑，只是跳过绘图。

### 3. 改完代码后同步网页

```bash
python tools/build_code_bundle.py   # code/*.py  → data/code-samples.js
node tools/build_lessons.mjs        # lessons/*.md → data/lessons.js
node tools/build_lectures.mjs <讲义.md>            # 20 周讲义 → data/lectures.js
node tools/build_atlas199.mjs <199算法资料包目录>  # 21 支/199 项 → data/algorithms.js 等
```

---

## 教程：20 周，每周一种「卡片式」结构

每篇教程固定六段，模仿《机器学习小抄》（Chris Albon）的「单概念卡片」：

1. **车间这一幕** —— 漫画式对白（HTML 气泡），把问题放进注塑车间。
2. **先用人话讲** —— 类比 + 一张带中文标注的 SVG 概念图。
3. **正式一点** —— 定义、公式、假设、边界条件。
4. **手算一遍** —— 小数字，能徒手算完的完整例子。
5. **回到车间** —— 这份数据怎么用、代码在哪、指标长什么样。
6. **工位上的坑** —— 车间语境的常见错误。
7. **深入一层** —— 推导、边界条件或反例（如正规方程、交叉熵梯度、偏差-方差分解、Shapley 值、卷积感受野）。
8. **延伸阅读（开源）** —— 每周配 3 个最对口的开源章节/工具，点击直达。
9. **自查** —— 4~5 道题。

课程分两段：

| 段 | 周次 | 重点 |
|---|---|---|
| 基础 | 1–12 | 问题定义、数据、回归、分类、树/集成、特征、聚类、NLP、时序、端到端、上线、复盘 |
| 进阶 | 13–16 | XGBoost 调参、预测性维护、可解释性与工艺归因、视觉缺陷检测 |
| 专题（选学） | 17–20 | 多步时序预测、因果推断与 DOE、深度学习入门、边缘部署与 MLOps |

教程正文用 Markdown 写在 `lessons/week01.md` … `week16.md`，构建脚本编译成 `data/lessons.js`：

```bash
node tools/build_lessons.mjs
```

支持的 Markdown 子集：`## / ###`、段落、列表、表格、`>` 提示框、``` 代码块、`**粗体**`、`` `行内代码` ``，以及三个自定义标记：

```md
[[play:logreg]]          内嵌一个真实可运行的模型
[[say:小周|模温怎么又飘了？]]   漫画对白（自动左右交替）
[[fig:confusion]]        插入一张 SVG 概念卡插图
```

插图库在 `assets/js/figures.js`（12 张：学习范式、训练/验证/测试、过拟合、偏差-方差、梯度下降、混淆矩阵、阈值分布、树切分、K-Means、PCA、时间切分、管线、漂移）。

每篇的 3 道自测题在 `data/quiz.js`，由 `learn.js` 渲染并即时判分。

每篇教程末尾还有一个「**讲义全文**」折叠区：内容来自《20 周机器学习与工业智能制造全量讲义》，按周编译进 `data/lectures.js`（每周 6 节：学习目标 / 正式定义与通俗类比 / 知识点拆解 / 工业场景与避坑 / 实战代码 / 作业验收）。重新生成：

```bash
node tools/build_lectures.mjs <讲义.md 路径>
```

---

## 制造业贯穿案例

`code/mfg_data.py` 生成三份确定性数据（seed 固定），20 周反复使用：

| 数据 | 规模 | 用途 |
|---|---|---|
| `mfg_quality.csv` | 3000 模次 × 13 列 | 良率/尺寸偏差：回归、分类、树、特征工程、端到端 |
| `mfg_daily.csv` | 180 天 | 日产量与不良率：时序、滞后特征、时间切分 |
| `mfg_vibration.csv` | 60 天逐小时 | 主轴振动：预测性维护、z 分数、异常检测 |

质量数据的真实概况（跑 `python code/mfg_data.py` 可复现）：良品率 **85.3%**、外观缺陷率 **7.0%**、尺寸偏差 σ≈0.035 mm、C 机台良品率最低（83.1%）、夜班缺陷率 9.8%。教程里引用的所有数字都来自这套数据。

---

## 游乐场：10 个纯前端模型

`assets/js/play.js` 是手写的模型引擎（无依赖），当前包含：

| 类型 | 模型 | 可调参数（节选） |
|---|---|---|
| 分类 | 逻辑回归 | 学习率、正则 C、判定阈值、二次特征 |
| 分类 | K 近邻 | k、等权/距离加权、标准化开关 |
| 分类 | 决策树 / 随机森林 | 深度、叶最少样本 / 树数量、深度 |
| 分类 | SVM | C、linear/rbf 核、γ |
| 回归 | 线性回归 / 多项式回归 / GBDT | 学习率、正则 λ / 阶数、训练点数 / 树数、收缩率 |
| 无监督 | K-Means / PCA | k、初始化 / 保留维度 |

分类边界用等值线扫描 + 概率热力图绘制，指标（准确率、P/R/F1、AUC、MSE、R²、轮廓系数、方差占比）随参数实时更新。

---

## 目录结构

```
.
├── index.html / basics.html / learn.html / play.html / map.html / algorithms.html / path.html / lab.html / code.html / refs.html
├── lessons/                   20 篇教程 Markdown 源文件
├── assets/
│   ├── css/site.css           设计系统 + 教程/游乐场/漫画样式
│   └── js/
│       ├── site.js            导航、进度存储
│       ├── learn.js           教程渲染、内嵌演示、自测判分
│       ├── figures.js         10 张 SVG 概念卡插图
│       ├── play.js            游乐场引擎 + 10 个模型
│       ├── algorithms.js      199 算法图谱：分类/搜索/详情/试验场联动
│       ├── pg199.js           19 类 Canvas 仿真引擎（来自 199 图谱资料包）
│       ├── atlas.js           42 模型图鉴：谱系光谱、筛选、搜索、展开
│       ├── map.js / path.js / lab.js / code.js
├── data/
│   ├── curriculum.js          6 阶段 / 39 概念 / 20 周 / 信号表
│   ├── lessons.js             由 lessons/*.md 生成
│   ├── quiz.js                48 道自测题
│   └── code-samples.js        由 tools 脚本生成
├── code/
│   ├── mfg_data.py            制造业数据生成器（全教程共用）
│   ├── week01…week20*.py      20 份独立脚本
│   └── outputs/               运行产物（图、报告、模型、mfg/ 数据）
├── tools/
│   ├── build_lessons.mjs
│   └── build_code_bundle.py
├── requirements.txt
└── README.md
```

---

## 设计说明

- **零依赖前端**：没有框架、没有构建步骤、没有 CDN。地图用 SVG，实验与模型用 Canvas，教程插图用内联 SVG。
- **模型真的在跑**：`play.js` 里的梯度下降、树分裂、对偶优化、K-Means 迭代都是实时计算。
- **制造业口径**：案例、指标、代价与阈值都按注塑车间的语境写，而不是通用玩具数据。
- **可解释优先**：代码保留打印、对比与「坑」的说明；进阶周专门讲相关 ≠ 因果。
- **移动端可用**：地图窄屏横向滚动，教程与游乐场自适应。

浏览器要求：近两年的 Chrome / Edge / Firefox / Safari。

---

## 开源参考

完整清单见 `refs.html`，制造业相关包括：

- [注塑质量预测（airtlab）](https://github.com/airtlab/machine-learning-for-quality-prediction-in-plastic-injection-molding)
- [Injection-moulding-AI](https://github.com/upinderpalsingh/Injection-moulding-AI)
- [旋转机械异常检测 LSTM-AE](https://github.com/muk0644/industrial-anomaly-detector-of-rotating-machinery-with-deep-learning)
- [XAI-PdMNet-Bench](https://github.com/tayyabrehman96/XAI-PdMNet-Bench-Industry-5.0)
- [UCI AI4I 2020 预测性维护数据](https://archive.ics.uci.edu/dataset/601/ai4i+2020+predictive+maintenance+dataset)

通用课程与实现：TensorFlow Playground、ML-For-Beginners、ML-From-Scratch、mlcourse.ai、动手学深度学习。版权归各作者，本站仅作索引与借鉴说明。

---

## 常见问题

**Q：网页打开是白屏 / 样式错乱？**
A：确认用浏览器打开 `index.html`；确认 `assets/`、`data/`、`lessons/` 与 HTML 同层。

**Q：教程里的演示不动？**
A：演示是真实运行的 JS；点「自动」开始训练，或拖滑块触发重绘。

**Q：教程里的插图不显示？**
A：插图由 `assets/js/figures.js` 生成；确认该文件存在且未被浏览器缓存旧版本。

**Q：Python 中文输出乱码？**
A：Windows 终端先执行 `chcp 65001`，或设置 `PYTHONIOENCODING=utf-8`。

**Q：勾选进度换台电脑就没了？**
A：进度只存在本机浏览器。

**Q：代码能直接用于生产吗？**
A：不能。教学版本：流程完整、注释充分，但缺少输入校验、日志、测试、监控与权限控制。

---

## 边界说明

- 模型效果受数据与业务影响，本项目不承诺任何指标。
- 医疗 / 金融 / 法律场景，以监管口径与官方规范为准。
- 本路径面向入门与转型学习者；完成路径不构成就业承诺。
- 浏览器内模型与合成数据均为教学简化，数值与真实产线不会完全一致。
