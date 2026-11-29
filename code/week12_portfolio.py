"""
第 12 周 · 复盘与路线选择
目标：把 12 周产出整理成作品集，并选定下一阶段方向。

运行：python code/week12_portfolio.py（先跑 week10，才有真实指标）
"""
import json
import os
import time

from mlkit import banner, section, finish, OUT_DIR

banner(12, "复盘与路线选择", "作品集 README / 能力盘点 / 下一阶段路线")

# ---------------------------------------------------------------- 读取指标
metrics_path = os.path.join(OUT_DIR, "metrics.json")
if os.path.exists(metrics_path):
    with open(metrics_path, encoding="utf-8") as f:
        m = json.load(f)
    print(f"  已读取 {metrics_path}")
else:
    m = {
        "dataset": "breast_cancer",
        "n_train": 426, "n_test": 143,
        "cv_auc": 0.995,
        "threshold": 0.45,
        "test": {"accuracy": 0.972, "precision": 0.981, "recall": 0.953, "f1": 0.967, "roc_auc": 0.995},
    }
    print("  未找到 metrics.json，使用示例指标（建议先跑 week10）。")

t = m["test"]
print(f"  项目：{m['dataset']} 二分类")
print(f"  测试集：准确率 {t['accuracy']} / 精确率 {t['precision']} / 召回率 {t['recall']} / F1 {t['f1']} / AUC {t['roc_auc']}")

# ---------------------------------------------------------------- 生成 README
section("生成作品集 README")

readme = f"""# 机器学习作品集 · 疾病辅助筛查分类器

> 用 12 周时间，从数据处理到模型上线走完一遍。以下结果均可由 `code/` 中的脚本复现。

## 1. 问题

根据细胞核形态特征，判断肿瘤恶性 / 良性，辅助医生做进一步检查分流。
**业务代价不对称**：漏诊（恶性判成良性）远比误报严重，因此优先保召回率。

## 2. 数据

- 来源：sklearn 内置乳腺癌数据集（{m['n_train'] + m['n_test']} 条，30 个特征）
- 切分：训练 {m['n_train']} / 测试 {m['n_test']}，分层抽样
- 防泄漏：缩放、调参、阈值选择全部在训练集内完成

## 3. 方法

| 环节 | 选择 | 理由 |
|---|---|---|
| 预处理 | StandardScaler | 逻辑回归对尺度敏感 |
| 模型 | Logistic Regression | 可解释、概率输出、强基线 |
| 调参 | 5 折 GridSearchCV（C、class_weight） | 小数据，CV 比单次切分稳 |
| 阈值 | 在训练集 OOF 预测上按 F1 选择（{m['threshold']}） | 避免用测试集调阈值 |
| 评估 | 精确率 / 召回率 / F1 / ROC-AUC | 不平衡与代价不对称 |

## 4. 结果

| 指标 | 数值 |
|---|---|
| ROC-AUC | {t['roc_auc']} |
| 准确率 | {t['accuracy']} |
| 精确率 | {t['precision']} |
| 召回率 | {t['recall']} |
| F1 | {t['f1']} |

混淆矩阵与阈值曲线见 `code/outputs/` 下的图与报告。

## 5. 反思（面试会被追问的三个点）

1. **数据够不够代表真实场景？** 单一数据集、单一来源，缺少外部验证。
2. **概率校准了吗？** 未做校准，概率不能直接当风险使用。
3. **上线后怎么发现变差？** 已写漂移检查脚本，但还没有真实线上监控。

## 6. 如果继续做

- 外部数据集验证 + 概率校准
- 用 SHAP 解释单条预测
- 封装成 HTTP 服务并加输入校验与日志
- 按周监控召回率与输入分布 PSI
"""
readme_path = os.path.join(OUT_DIR, "PORTFOLIO.md")
os.makedirs(OUT_DIR, exist_ok=True)
with open(readme_path, "w", encoding="utf-8") as f:
    f.write(readme)
print(f"  [文件] {readme_path}")

# ---------------------------------------------------------------- 三条路线
section("下一阶段：三条路线，选一条走 8 周")
routes = [
    ("深度学习 / CV / NLP", "CS231n + PyTorch 官方教程；先微调一个预训练模型，再自己训一个小网络。",
     "适合：数据多、想做图像/文本、能接受调参和算力成本。"),
    ("数据分析 / 业务分析", "SQL + 指标体系 + A/B 实验；把「模型」换成「能推动决策的分析」。",
     "适合：喜欢和业务打交道、更关心「所以做什么」。"),
    ("ML 工程 / 上线", "Docker + FastAPI + 特征库 + 监控；把 week10-11 的项目真正部署一次。",
     "适合：喜欢工程、关心稳定性和成本。"),
]
for i, (name, action, who) in enumerate(routes, 1):
    print(f"\n  {i}. {name}")
    print(f"     下一步：{action}")
    print(f"     {who}")

# ---------------------------------------------------------------- 能力盘点
section("能力盘点：能打勾的才算学会")
checks = [
    "能对一份脏数据独立完成清洗，并解释每个决定",
    "能用 sklearn 跑通回归 / 分类 / 聚类，并做可信的评估",
    "能识别数据泄漏、过拟合、类别不平衡三类坑",
    "能把模型保存、加载、封装成可调用的服务",
    "能写一页项目报告，说清问题、方法、结果、局限",
]
for c in checks:
    print(f"  [ ] {c}")

# ---------------------------------------------------------------- 作品集建议
section("作品集：两个项目就够了")
print("  1. 一个表格数据项目（本项目的分类器）—— 证明你会完整流程")
print("  2. 一个你真正关心的领域项目 —— 证明你能定义问题，而不只是调库")
print("\n  每个项目 README 必须包含：问题、数据、方法、结果、局限、复现命令。")
print("  没有「局限」一节的 README，通常会被认为没想过上线。")

finish(
    "一份可展示的作品集 README + 下一阶段路线图",
    [
        "能用 3 分钟讲清你最好的项目吗？",
        "你的项目里哪一步最可能被别人质疑？",
        "下一阶段你选深度学习、数据分析还是 ML 工程？",
    ],
)
