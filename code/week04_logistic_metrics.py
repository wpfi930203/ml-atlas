"""
第 4 周 · 逻辑回归与评估指标
目标：从「准确率」的陷阱里走出来，能按业务代价选择阈值。

数据：合成的一份「疾病筛查」数据（阳性只占 10%），专门用来暴露准确率的陷阱。
运行：python code/week04_logistic_metrics.py
"""
import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score, confusion_matrix, f1_score, precision_recall_curve,
    precision_score, recall_score, roc_auc_score, roc_curve,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from mlkit import banner, section, finish, save_fig, save_text, plt, HAS_MPL

banner(4, "逻辑回归与评估指标", "混淆矩阵 / 精确率 / 召回率 / F1 / ROC-AUC / 阈值取舍")

# ---------------------------------------------------------------- 数据
X, y = make_classification(
    n_samples=2000, n_features=12, n_informative=8, n_redundant=2,
    weights=[0.90, 0.10], class_sep=1.35, flip_y=0.03, random_state=7,
)
print(f"  样本 {X.shape[0]} 条，特征 {X.shape[1]} 个")
print(f"  阳性 {int(y.sum())} 条（{y.mean():.1%}），阴性 {int((1 - y).sum())} 条")
print("  注意：阳性只占一成。这个比例决定了「准确率」会骗人。")

X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=3000))
model.fit(X_tr, y_tr)
proba = model.predict_proba(X_te)[:, 1]

# ---------------------------------------------------------------- 0.5 阈值
section("先把阈值定在 0.5，看混淆矩阵")
pred = (proba >= 0.5).astype(int)
cm = confusion_matrix(y_te, pred, labels=[1, 0])
tp, fn = cm[0, 0], cm[0, 1]     # 实际阳性
fp, tn = cm[1, 0], cm[1, 1]     # 实际阴性
print("                 预测阳性   预测阴性")
print(f"  实际阳性      {tp:>6}     {fn:>6}")
print(f"  实际阴性      {fp:>6}     {tn:>6}")
print(f"\n  准确率 Accuracy  = {accuracy_score(y_te, pred):.3f}   <- 看起来还行")
print(f"  精确率 Precision = {precision_score(y_te, pred):.3f}   <- 报出来的里有多少是真的")
print(f"  召回率 Recall    = {recall_score(y_te, pred):.3f}   <- 真的里抓到了多少")
print(f"  F1               = {f1_score(y_te, pred):.3f}")
print(f"  ROC-AUC          = {roc_auc_score(y_te, proba):.3f}")
print(f"\n  有 {fn} 个阳性被漏掉。准确率 {accuracy_score(y_te, pred):.0%} 的同时，漏掉了 {fn / max(int(y_te.sum()), 1):.0%} 的阳性。")

base = max(y_te.mean(), 1 - y_te.mean())
print(f"  参照：全判「阴性」的准确率 = {base:.3f}。你的模型必须明显超过它才有意义。")

# ---------------------------------------------------------------- 阈值扫描
section("扫一遍阈值：精确率与召回率在互相拉扯")
print(f"  {'阈值':>5}{'精确率':>9}{'召回率':>9}{'F1':>9}{'准确率':>9}{'漏诊 FN':>9}")
for t in np.arange(0.10, 0.91, 0.10):
    p = (proba >= t).astype(int)
    prec = precision_score(y_te, p, zero_division=0)
    rec = recall_score(y_te, p, zero_division=0)
    f1 = f1_score(y_te, p, zero_division=0)
    acc = accuracy_score(y_te, p)
    miss = int(((y_te == 1) & (p == 0)).sum())
    print(f"  {t:>5.1f}{prec:>9.3f}{rec:>9.3f}{f1:>9.3f}{acc:>9.3f}{miss:>9}")
print("\n  阈值越低 → 宁可错报也不漏报（召回高、精确低）；阈值越高 → 相反。")

# ---------------------------------------------------------------- 业务选择
section("如果这是筛查：漏诊比误诊贵得多")
best_t, best_prec, best_rec = None, -1, 0
for t in np.arange(0.05, 0.96, 0.01):
    p = (proba >= t).astype(int)
    rec = recall_score(y_te, p, zero_division=0)
    prec = precision_score(y_te, p, zero_division=0)
    if rec >= 0.75 and prec > best_prec:
        best_t, best_prec, best_rec = t, prec, rec
if best_t is not None:
    p = (proba >= best_t).astype(int)
    print(f"  在「召回率 >= 0.75」的前提下，最佳阈值 = {best_t:.2f}")
    print(f"  此时精确率 = {best_prec:.3f}，召回率 = {best_rec:.3f}")
    print(f"  代价：{int(((p == 1) & (y_te == 0)).sum())} 个阴性被误报，需要进一步复查。")
    print("  这个取舍不是模型决定的，是业务决定的。")

# ---------------------------------------------------------------- 报告
report = [
    "# 第 4 周 · 指标取舍分析",
    "",
    f"- 测试集 {len(y_te)} 条，阳性 {int(y_te.sum())} 条（{y_te.mean():.1%}）",
    f"- ROC-AUC: {roc_auc_score(y_te, proba):.3f}",
    f"- 阈值 0.5：精确率 {precision_score(y_te, pred):.3f}，召回率 {recall_score(y_te, pred):.3f}，"
    f"F1 {f1_score(y_te, pred):.3f}，准确率 {accuracy_score(y_te, pred):.3f}",
    "",
    "## 结论",
    "筛查场景优先保召回率（少漏诊），用较低阈值；误报由后续复查消化。",
    "如果是自动拦截场景，则应优先精确率（少误伤）。",
    "阈值是业务参数，不是模型参数；它必须在验证集上选，在测试集上报。",
]
save_text("\n".join(report), "week04_metric_tradeoff.md")

# ---------------------------------------------------------------- 图
if HAS_MPL:
    fig, axes = plt.subplots(1, 2, figsize=(10, 4.2))
    fpr, tpr, _ = roc_curve(y_te, proba)
    axes[0].plot(fpr, tpr, color="#bf4f28", lw=2, label=f"AUC = {roc_auc_score(y_te, proba):.3f}")
    axes[0].plot([0, 1], [0, 1], "--", color="#999", lw=1)
    axes[0].set_xlabel("False Positive Rate")
    axes[0].set_ylabel("True Positive Rate")
    axes[0].set_title("ROC curve")
    axes[0].legend(loc="lower right")
    axes[0].grid(alpha=0.3)

    prec, rec, _ = precision_recall_curve(y_te, proba)
    axes[1].plot(rec, prec, color="#1d6b62", lw=2)
    axes[1].axhline(y_te.mean(), color="#999", ls="--", lw=1, label="baseline (random)")
    axes[1].set_xlabel("Recall")
    axes[1].set_ylabel("Precision")
    axes[1].set_title("Precision-Recall curve")
    axes[1].legend(loc="upper right")
    axes[1].grid(alpha=0.3)
    save_fig(fig, "week04_roc_pr.png")

finish(
    "阈值-指标曲线 + 一页取舍分析",
    [
        "99% 准确率的模型为什么可能毫无用处？",
        "漏诊和误诊，分别对应哪个指标？",
        "AUC 高就一定代表阈值选得好吗？",
    ],
)
