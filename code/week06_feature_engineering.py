"""
第 6 周 · 特征工程专周
目标：在同一份数据上做消融实验，把模型效果提升一档，并说清每一分来自哪一步。

运行：python code/week06_feature_engineering.py
"""
import time

import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.feature_selection import SelectKBest, f_regression
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import GridSearchCV, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline

from mlkit import banner, section, finish, save_fig, plt, HAS_MPL

rng = np.random.default_rng(11)

banner(6, "特征工程专周", "构造特征 → 特征选择 → 正则 → 调参，做一次可归因的提分")

# ---------------------------------------------------------------- 造一份「有非线性结构」的数据
n = 600
area = rng.uniform(40, 160, n)
rooms = rng.integers(1, 5, n).astype(float)
age = rng.uniform(0, 30, n)
floor = rng.integers(1, 30, n).astype(float)
noise1, noise2, noise3 = (rng.normal(size=n) for _ in range(3))

price = (
    2.5 * area
    + 8.0 * floor
    + 2.0 * (age - 15) ** 2     # 房龄的 U 型效应：太新太旧都便宜，15 年左右最贵
    + 15.0 * rooms
    + rng.normal(0, 15, n)
)

X = np.column_stack([area, rooms, age, floor, noise1, noise2, noise3])
y = price
names = ["area", "rooms", "age", "floor", "noise1", "noise2", "noise3"]
print(f"  样本 {n} 条，原始特征 {X.shape[1]} 个（其中 3 个是纯噪声）")
print("  真实关系包含：(房龄-15)^2 的 U 型效应、area*rooms 的交互——线性模型看不到这些。")

X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)

def add_features(X):
    """只依赖原始特征、不依赖标签的确定性变换，可以安全地在切分后统一计算。"""
    area, rooms, age, floor = X[:, 0], X[:, 1], X[:, 2], X[:, 3]
    return np.column_stack([
        X,
        (age - 15) ** 2,       # 业务直觉：房龄 15 年左右最保值
        age ** 2,              # 非线性
        area * rooms,          # 交互项
        rooms ** 2,            # 非线性
        age * rooms,           # 交互
        area / rooms,          # 比率
    ])

X_tr2, X_te2 = add_features(X_tr), add_features(X_te)

# ---------------------------------------------------------------- 消融实验
section("消融实验：每加一步，R² 变了多少")
rows = []

def evaluate(name, model, Xa, Xb):
    t0 = time.perf_counter()
    cv = cross_val_score(model, Xa, y_tr, cv=5, scoring="r2")
    model.fit(Xa, y_tr)
    test_r2 = model.score(Xb, y_te)
    rows.append((name, cv.mean(), cv.std(), test_r2, time.perf_counter() - t0))
    print(f"  {name:<26}{cv.mean():>9.3f} ± {cv.std():.3f}{test_r2:>10.3f}")

evaluate("① 线性回归（原始特征）", LinearRegression(), X_tr, X_te)
evaluate("② 线性回归（+ 构造特征）", LinearRegression(), X_tr2, X_te2)

# 特征选择：用 f 检验筛到 Top8（注意：选择器放进 Pipeline，只在每折训练集上 fit）
select_pipe = Pipeline([
    ("select", SelectKBest(f_regression, k=8)),
    ("model", LinearRegression()),
])
evaluate("③ 线性回归（+ 构造 + 选择 Top8）", select_pipe, X_tr2, X_te2)

evaluate("④ 随机森林（原始特征）", RandomForestRegressor(n_estimators=300, random_state=42, n_jobs=-1), X_tr, X_te)
evaluate("⑤ 随机森林（+ 构造特征）", RandomForestRegressor(n_estimators=300, random_state=42, n_jobs=-1), X_tr2, X_te2)

# ---------------------------------------------------------------- 调参
section("网格搜索：在 ⑤ 的基础上继续压榨")
param_grid = {
    "max_depth": [None, 10, 16],
    "min_samples_leaf": [1, 2, 5],
    "max_features": [1.0, 0.6],
}
gs = GridSearchCV(
    RandomForestRegressor(n_estimators=300, random_state=42, n_jobs=-1),
    param_grid, cv=5, scoring="r2", n_jobs=-1,
)
t0 = time.perf_counter()
gs.fit(X_tr2, y_tr)
tune_time = time.perf_counter() - t0
rows.append(("⑥ 随机森林（调参后）", gs.best_score_, 0.0, gs.score(X_te2, y_te), tune_time))
print(f"  最佳参数: {gs.best_params_}")
print(f"  ⑥ 随机森林（调参后）    {gs.best_score_:>9.3f}           {gs.score(X_te2, y_te):>10.3f}")

# ---------------------------------------------------------------- 归因
section("归因表（测试集 R²）")
print(f"  {'步骤':<26}{'CV R²':>9}{'测试 R²':>10}{'提升':>10}")
prev = None
for name, cv, _, test, _ in rows:
    delta = "" if prev is None else f"{test - prev:+.3f}"
    print(f"  {name:<26}{cv:>9.3f}{test:>10.3f}{delta:>10}")
    prev = test
print("\n  注意看每一步的提升来自哪：这张表就是为了防止「以为调参很神」。")
print("  真实项目里更常见的顺序是：先把特征做对，再考虑换更复杂的模型。")

# ---------------------------------------------------------------- 图
if HAS_MPL:
    fig, ax = plt.subplots(figsize=(9, 4))
    labels = ["linear\nraw", "linear\n+feat", "linear\n+select", "RF\nraw", "RF\n+feat", "RF\ntuned"]
    vals = [r[3] for r in rows]
    colors = ["#c9b78c", "#d9a441", "#a8781f", "#8fb0c9", "#5b8cba", "#2b5885"]
    ax.bar(labels, vals, color=colors)
    for i, v in enumerate(vals):
        ax.text(i, v + 0.005, f"{v:.3f}", ha="center", fontsize=9)
    ax.set_ylim(min(vals) - 0.08, max(vals) + 0.04)
    ax.set_ylabel("test R²")
    ax.set_title("Ablation: where does the improvement come from?")
    ax.grid(axis="y", alpha=0.3)
    save_fig(fig, "week06_ablation.png")

finish(
    "提分归因表（每一步 +多少分）+ 最终 pipeline",
    [
        "交叉验证为什么比单次切分更可信？",
        "L1 和 L2 正则分别会把系数变成什么样？",
        "调参前必须先固定什么？",
    ],
)
