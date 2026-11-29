"""
第 1 周 · 机器学习是什么
目标：分清「写规则」和「从数据学规律」，亲眼看到过拟合。

运行：python code/week01_what_is_ml.py
"""
import numpy as np

from mlkit import banner, section, kv, finish

rng = np.random.default_rng(42)

banner(1, "机器学习是什么", "把『规则』和『从数据学规律』分开，并理解为什么要留测试集")

# ---------------------------------------------------------------- 数据
# 面积（平米）与总价（万元）。真实关系约等于 1.2 * 面积 + 20，外加噪声。
n = 24
area = np.round(rng.uniform(35, 135, n), 1)
price = np.round(1.2 * area + 20 + rng.normal(0, 6, n), 1)

idx = rng.permutation(n)
train_idx, test_idx = idx[:16], idx[16:]

section("数据长什么样")
print(f"  共 {n} 条样本，16 条训练、8 条测试（测试集先锁进抽屉，不参与任何决定）")
print("  面积(㎡)   总价(万)")
for i in range(5):
    print(f"  {area[i]:>8.1f}  {price[i]:>8.1f}")
print("  ...")

# ---------------------------------------------------------------- 方法 1：手写规则
# 假设：不看数据，凭直觉写死「总价 = 1.0 * 面积」。
section("方法 1：手写规则 price = 1.0 * area")

def mae(y_true, y_pred):
    return float(np.mean(np.abs(y_true - y_pred)))

rule_pred = 1.0 * area
rule_test = mae(price[test_idx], rule_pred[test_idx])
print(f"  测试集平均绝对误差 MAE = {rule_test:.2f} 万元")
print("  规则稳定、可解释，但斜率是拍脑袋定的。")

# ---------------------------------------------------------------- 方法 2：从数据学
# 只拿训练集，学出 y = w * x + b（最小二乘闭式解）。
section("方法 2：只用训练集，学出 w 和 b")

x_tr, y_tr = area[train_idx], price[train_idx]
w = np.cov(x_tr, y_tr, bias=True)[0, 1] / np.var(x_tr)
b = y_tr.mean() - w * x_tr.mean()
print(f"  学到的规则：price = {w:.3f} * area + {b:.1f}")
print(f"  训练集 MAE = {mae(y_tr, w * x_tr + b):.2f} 万元")
print(f"  测试集 MAE = {mae(price[test_idx], w * area[test_idx] + b):.2f} 万元")
print("  同一个模型，测试误差才是你真正关心的数字。")

# ---------------------------------------------------------------- 方法 3：背题家
# 训练时把每条训练样本的答案原样记住；测试时遇到没见过的样本，只能瞎猜。
section("方法 3：背题家（把训练集答案全背下来）")

def memorize(x):
    for xi, yi in zip(x_tr, y_tr):
        if abs(xi - x) < 1e-9:
            return yi
    return float(y_tr.mean())  # 没见过就猜训练集均值

train_pred_mem = np.array([memorize(x) for x in x_tr])
test_pred_mem = np.array([memorize(x) for x in area[test_idx]])
print(f"  训练集 MAE = {mae(y_tr, train_pred_mem):.2f} 万元   <- 几乎为 0，看起来完美")
print(f"  测试集 MAE = {mae(price[test_idx], test_pred_mem):.2f} 万元   <- 一到新数据就露馅")
print("  这就是过拟合：背下了训练集的噪声，而不是学到面积与价格的规律。")

# ---------------------------------------------------------------- 对比
section("三种做法放在一起")
print(f"  {'做法':<12}{'训练 MAE':>10}{'测试 MAE':>10}")
print(f"  {'手写规则':<12}{mae(price, rule_pred):>10.2f}{rule_test:>10.2f}")
print(f"  {'从数据学习':<12}{mae(y_tr, w * x_tr + b):>10.2f}{mae(price[test_idx], w * area[test_idx] + b):>10.2f}")
print(f"  {'背题家':<12}{mae(y_tr, train_pred_mem):>10.2f}{mae(price[test_idx], test_pred_mem):>10.2f}")

# ---------------------------------------------------------------- 概念地图
section("把这张地图记住（本课程的主干）")
print("""
  机器学习
  ├─ 有标签 → 监督学习
  │   ├─ 预测连续值 → 回归（线性回归 / 回归树）
  │   └─ 预测类别   → 分类（逻辑回归 / 树 / 集成）
  ├─ 没标签 → 无监督学习
  │   ├─ 分组 → 聚类（K-Means / 层次聚类）
  │   └─ 压缩与可视化 → 降维（PCA / t-SNE）
  └─ 怎么知道好不好 → 评估
      ├─ 切分：训练 / 验证 / 测试
      ├─ 指标：MAE / 混淆矩阵 / 精确率 / 召回率
      └─ 防过拟合：正则化 / 交叉验证 / 更多数据
""")

finish(
    "一张手绘概念地图 + 一份「规则 vs 学习」对比记录",
    [
        "能用「背题家 vs 学霸」向外行解释过拟合吗？",
        "能说清为什么不能用测试集调参吗？",
        "能不看资料画出上面的概念主干吗？",
    ],
)
