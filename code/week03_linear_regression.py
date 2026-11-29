"""
第 3 周 · 线性回归
目标：亲手推一次梯度下降，理解损失函数、学习率与收敛。

运行：python code/week03_linear_regression.py
"""
import numpy as np
from sklearn.datasets import load_diabetes
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

from mlkit import banner, section, kv, finish, save_fig, plt, HAS_MPL

banner(3, "线性回归", "从零实现梯度下降，再和 sklearn 的结果对一遍")

# ---------------------------------------------------------------- 数据
data = load_diabetes()
X, y = data.data, data.target
names = data.feature_names
print(f"  样本 {X.shape[0]} 条，特征 {X.shape[1]} 个；目标 y 是 1 年后的疾病进展指标")
print(f"  y 范围 [{y.min():.0f}, {y.max():.0f}]，均值 {y.mean():.0f}")

X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)
scaler = StandardScaler().fit(X_tr)
X_tr_s, X_te_s = scaler.transform(X_tr), scaler.transform(X_te)

# ---------------------------------------------------------------- 从零实现
section("从零实现：批量梯度下降")

def add_bias(X):
    return np.c_[np.ones(X.shape[0]), X]

def gradient_descent(X, y, lr=0.05, iters=2000):
    Xb = add_bias(X)
    w = np.zeros(Xb.shape[1])
    losses = []
    n = len(y)
    for _ in range(iters):
        err = Xb @ w - y
        loss = float(np.mean(err ** 2))
        losses.append(loss)
        if not np.isfinite(loss) or loss > 1e12:
            break
        grad = (2.0 / n) * (Xb.T @ err)
        w -= lr * grad
    return w, losses

print("  损失函数: MSE = mean((y_hat - y)^2)")
print("  更新规则: w <- w - lr * dMSE/dw")
print("\n  不同学习率的最终训练 MSE:")
results = {}
for lr in (0.005, 0.05, 0.2):
    w, losses = gradient_descent(X_tr_s, y_tr, lr=lr, iters=2000)
    results[lr] = (w, losses)
    print(f"    lr={lr:<6} 最终 MSE={losses[-1]:>10.1f}  迭代={len(losses)}")
print("  lr 太小：下降慢、没走到谷底；lr 太大：可能震荡甚至发散。")

# ---------------------------------------------------------------- 对比 sklearn
section("对照 sklearn.LinearRegression（闭式解）")
w_gd, losses = results[0.05]
sk = LinearRegression().fit(X_tr_s, y_tr)

print(f"  GD 截距 {w_gd[0]:.3f} / sklearn 截距 {sk.intercept_:.3f}")
print(f"  系数向量相关系数: {np.corrcoef(w_gd[1:], sk.coef_)[0, 1]:.4f}")
print("\n  前 5 个特征的系数（标准化后，可比大小）:")
print(f"    {'特征':<10}{'GD':>12}{'sklearn':>12}")
for i in np.argsort(-np.abs(sk.coef_))[:5]:
    print(f"    {names[i]:<10}{w_gd[1 + i]:>12.3f}{sk.coef_[i]:>12.3f}")

# ---------------------------------------------------------------- 评估
section("评估：R² / RMSE / MAE")
pred_gd = add_bias(X_te_s) @ w_gd
print(f"  GD      R²={r2_score(y_te, pred_gd):.3f}  RMSE={np.sqrt(mean_squared_error(y_te, pred_gd)):.1f}  MAE={mean_absolute_error(y_te, pred_gd):.1f}")
pred_sk = sk.predict(X_te_s)
print(f"  sklearn R²={r2_score(y_te, pred_sk):.3f}  RMSE={np.sqrt(mean_squared_error(y_te, pred_sk)):.1f}  MAE={mean_absolute_error(y_te, pred_sk):.1f}")
print("  R²=0.45 左右说明：线性模型只能解释约一半方差。这不是 bug，是数据本身的复杂度。")

# ---------------------------------------------------------------- 可视化
if HAS_MPL:
    fig, axes = plt.subplots(1, 2, figsize=(10, 4))
    for lr, (_, ls) in results.items():
        axes[0].plot(ls, label=f"lr={lr}")
    axes[0].set_xlabel("iteration")
    axes[0].set_ylabel("train MSE")
    axes[0].set_title("Gradient descent: loss curves")
    axes[0].legend()
    axes[0].grid(alpha=0.3)

    axes[1].scatter(y_te, pred_sk, s=18, alpha=0.75, color="#bf4f28")
    lim = [min(y_te.min(), pred_sk.min()), max(y_te.max(), pred_sk.max())]
    axes[1].plot(lim, lim, "--", color="#1d6b62", lw=1)
    axes[1].set_xlabel("actual")
    axes[1].set_ylabel("predicted")
    axes[1].set_title("Test set: predicted vs actual")
    axes[1].grid(alpha=0.3)
    save_fig(fig, "week03_linear_regression.png")
else:
    print("\n[提示] 未安装 matplotlib，跳过绘图。pip install matplotlib 后重跑可得到 loss 曲线图。")

finish(
    "loss 曲线 + 系数解释（每个特征涨 1 个标准差，目标变多少）",
    [
        "学习率太大会怎样、太小会怎样？",
        "R² 等于 0 意味着模型什么也没学到吗？",
        "线性回归的系数能直接解释成因果吗？",
    ],
)
