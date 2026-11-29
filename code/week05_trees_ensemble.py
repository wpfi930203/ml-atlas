"""
第 5 周 · 决策树与集成
目标：理解为什么随机森林 / 梯度提升是表格数据之王，并做一次同数据多模型对比。

运行：python code/week05_trees_ensemble.py
"""
import time

import numpy as np
from sklearn.datasets import load_wine
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.tree import DecisionTreeClassifier, export_text

from mlkit import banner, section, finish, save_fig, plt, HAS_MPL

banner(5, "决策树与集成", "同一份数据，三种模型：指标 / 耗时 / 可解释性")

# ---------------------------------------------------------------- 数据
data = load_wine()
X, y = data.data, data.target
names = data.feature_names
print(f"  样本 {X.shape[0]} 条，特征 {X.shape[1]} 个，类别 {len(np.unique(y))} 个（三种酒）")
print(f"  类别分布: {dict(zip(*np.unique(y, return_counts=True)))}")

X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

# ---------------------------------------------------------------- 三个模型
models = {
    "决策树 (max_depth=3)": DecisionTreeClassifier(max_depth=3, random_state=42),
    "随机森林 (300 棵)": RandomForestClassifier(n_estimators=300, random_state=42, n_jobs=-1),
    "梯度提升 (HistGB)": HistGradientBoostingClassifier(random_state=42),
}

section("5 折交叉验证 + 测试集 + 训练耗时")
print(f"  {'模型':<22}{'CV 准确率':>16}{'测试准确率':>12}{'训练耗时':>10}")
results = {}
for name, model in models.items():
    t0 = time.perf_counter()
    cv = cross_val_score(model, X_tr, y_tr, cv=5, scoring="accuracy")
    model.fit(X_tr, y_tr)
    dt = time.perf_counter() - t0
    test_acc = model.score(X_te, y_te)
    results[name] = (cv, test_acc, dt, model)
    print(f"  {name:<22}{cv.mean():>10.3f} ± {cv.std():.3f}{test_acc:>10.3f}{dt:>9.3f}s")

print("\n  单棵树的方差大（CV 波动大），集成把多棵树的意见平均，方差就下来了。")

# ---------------------------------------------------------------- 可解释性
section("单棵树长什么样（深度 3，可读性换来的）")
tree = models["决策树 (max_depth=3)"]
rules = export_text(tree, feature_names=list(names), max_depth=3)
print(rules)
print("  树的每条路径就是一条 if-else 规则，业务能直接读懂——这是它最大的价值。")

# ---------------------------------------------------------------- 特征重要性
section("随机森林眼中的重要特征")
rf = models["随机森林 (300 棵)"]
imp = rf.feature_importances_
order = np.argsort(-imp)
for i in order[:8]:
    bar = "#" * int(imp[i] * 80)
    print(f"  {names[i]:<22}{imp[i]:.3f}  {bar}")

print("\n  注意：重要性高只说明「这个特征被树频繁用来降不纯度」，")
print("  不代表它对结果有因果作用，也不代表换成线性模型它仍然重要。")

# ---------------------------------------------------------------- 图
if HAS_MPL:
    fig, axes = plt.subplots(1, 2, figsize=(11, 4.2))
    labels = ["Tree", "RandomForest", "GradientBoosting"]
    means = [results[k][0].mean() for k in models]
    stds = [results[k][0].std() for k in models]
    axes[0].bar(labels, means, yerr=stds, capsize=4, color=["#d9a441", "#bf4f28", "#1d6b62"])
    axes[0].set_ylim(0.85, 1.02)
    axes[0].set_ylabel("5-fold CV accuracy")
    axes[0].set_title("Model comparison")
    axes[0].grid(axis="y", alpha=0.3)

    top = order[:8][::-1]
    axes[1].barh([names[i] for i in top], imp[top], color="#2b5885")
    axes[1].set_title("RandomForest feature importance")
    axes[1].grid(axis="x", alpha=0.3)
    save_fig(fig, "week05_models.png")

finish(
    "对比表 + 一段「为什么集成更强」的解释",
    [
        "单棵树为什么容易过拟合，集成怎么缓解？",
        "随机森林的「随机」体现在哪两处？",
        "特征重要性高就代表这个特征有因果作用吗？",
    ],
)
