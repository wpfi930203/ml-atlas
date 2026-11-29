"""
第 2 周 · 数据处理基本功
目标：独立完成一份真实数据的清洗，并说清每个决定背后的理由。

运行：python code/week02_data_prep.py
"""
import os

import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

from mlkit import banner, section, kv, finish, save_text, OUT_DIR

rng = np.random.default_rng(7)

banner(2, "数据处理基本功", "缺失值 / 异常值 / 标准化 / 编码 / 数据泄漏，一次走完")

# ---------------------------------------------------------------- 造一份「脏」数据
n = 420
city = rng.choice(["北京", "上海", "广州", "深圳"], size=n, p=[0.4, 0.3, 0.2, 0.1])
age = rng.normal(34, 9, n)
income = rng.lognormal(mean=2.4, sigma=0.55, size=n) * 10  # 万元/年
spend = 0.06 * income * 100 + 40 + rng.normal(0, 60, n)     # 月消费

df = pd.DataFrame({"city": city, "age": age, "income": income, "spend": spend})

# 人为制造问题：缺失、异常、类别缺失
miss_age = rng.choice(n, 36, replace=False)
miss_spend = rng.choice(n, 22, replace=False)
df.loc[miss_age, "age"] = np.nan
df.loc[miss_spend, "spend"] = np.nan
df.loc[rng.choice(n, 8, replace=False), "city"] = np.nan
df.loc[rng.choice(n, 6, replace=False), "income"] *= 12       # 极端值

section("STEP 0 · 体检")
print(f"  形状: {df.shape[0]} 行 × {df.shape[1]} 列")
print("\n  缺失比例:")
for col, r in df.isna().mean().items():
    print(f"    {col:<8}{r:>7.1%}")
print("\n  数值列描述:")
print(df[["age", "income", "spend"]].describe().round(1).to_string())

# ---------------------------------------------------------------- 切分
# 铁律：先切分，再做任何「从数据里算出来」的处理。否则测试集信息会漏进训练。
section("STEP 1 · 先切分（8 : 2）")
train, test = train_test_split(df, test_size=0.2, random_state=42)
print(f"  训练集 {len(train)} 行，测试集 {len(test)} 行")
print("  之后所有中位数、均值、缩放参数，都只允许从训练集计算。")

report = ["# 数据清洗报告", "", f"原始数据：{df.shape[0]} 行 × {df.shape[1]} 列", ""]

# ---------------------------------------------------------------- 缺失值
section("STEP 2 · 缺失值：先问『为什么缺』")
print("  age 缺失：可能是用户没填 → 用训练集中位数填充，并加一个『是否缺失』标记")
print("  spend 缺失：可能是当月没消费 → 同样用中位数，但保留标记更重要")
print("  city 缺失：本身可能就是信息 → 单独归为『未知』类别")

age_median = train["age"].median()
spend_median = train["spend"].median()
print(f"\n  训练集中位数: age={age_median:.1f}, spend={spend_median:.1f}")

for part in (train, test):
    part["age_missing"] = part["age"].isna().astype(int)
    part["spend_missing"] = part["spend"].isna().astype(int)
    part["age"] = part["age"].fillna(age_median)
    part["spend"] = part["spend"].fillna(spend_median)
    part["city"] = part["city"].fillna("未知")

report += [
    "## 缺失值",
    f"- age：中位数 {age_median:.1f} 填充，并保留 age_missing 标记",
    f"- spend：中位数 {spend_median:.1f} 填充，并保留 spend_missing 标记",
    "- city：填充为『未知』，不猜测",
    "",
]

# ---------------------------------------------------------------- 异常值
section("STEP 3 · 异常值：先判断是错误还是真实极端")
q1, q3 = train["income"].quantile([0.25, 0.75])
iqr = q3 - q1
low, high = max(0.0, q1 - 1.5 * iqr), q3 + 1.5 * iqr
print(f"  用训练集算 IQR 边界: [{low:.1f}, {high:.1f}] 万元")
out_train = ((train["income"] < low) | (train["income"] > high)).sum()
out_test = ((test["income"] < low) | (test["income"] > high)).sum()
print(f"  训练集越界 {out_train} 条，测试集越界 {out_test} 条")
print(f"  处理前 income 均值: {train['income'].mean():.1f}")
train["income"] = train["income"].clip(low, high)
test["income"] = test["income"].clip(low, high)
print(f"  截断后 income 均值: {train['income'].mean():.1f}")
print("  注意：这里假设极端值是录入错误。若它是真实大客户，截断会删掉关键信号。")

report += [
    "## 异常值",
    f"- 训练集 IQR 边界 [{low:.1f}, {high:.1f}]，超出部分截断",
    f"- 训练集截断 {out_train} 条，测试集 {out_test} 条",
    "- 决策依据：先判断是录入错误还是真实极端值；本次按录入错误处理",
    "",
]

# ---------------------------------------------------------------- 编码
section("STEP 4 · 类别编码：无序类别用 one-hot")
train = pd.get_dummies(train, columns=["city"], prefix="city", dtype=float)
test = pd.get_dummies(test, columns=["city"], prefix="city", dtype=float)
test = test.reindex(columns=train.columns, fill_value=0.0)   # 对齐列，防止测试集少类别
print("  编码后列:", ", ".join([c for c in train.columns if c.startswith("city_")]))
print("  测试集按训练集列对齐，缺失的类别补 0（线上可能遇到训练没见过的城市）")

report += ["## 编码", "- city 使用 one-hot；测试集按训练集列对齐，未知类别全 0", ""]

# ---------------------------------------------------------------- 标准化 + 泄漏演示
section("STEP 5 · 标准化：只能在训练集上 fit")
num_cols = ["age", "income", "spend"]

leaky_scaler = StandardScaler().fit(pd.concat([train[num_cols], test[num_cols]]))
correct_scaler = StandardScaler().fit(train[num_cols])

leaky_test = leaky_scaler.transform(test[num_cols])
correct_test = correct_scaler.transform(test[num_cols])
print(f"  错误做法（全量 fit）后，测试集 age 均值 = {leaky_test[:, 0].mean():+.3f}")
print(f"  正确做法（训练集 fit）后，测试集 age 均值 = {correct_test[:, 0].mean():+.3f}")
print("  正确做法下测试集均值不必为 0——它本来就和训练集分布略有不同。")
print("  如果强行让测试集均值为 0，说明你已经把测试集的信息用掉了。")

train[num_cols] = correct_scaler.transform(train[num_cols])
test[num_cols] = correct_test

report += [
    "## 标准化",
    "- 使用 StandardScaler，只在训练集 fit，再 transform 测试集",
    "- 错误做法（全量 fit）会把测试集分布信息泄漏进训练",
    "",
]

# ---------------------------------------------------------------- 结果
section("STEP 6 · 清洗后检查")
print(f"  训练集缺失值: {int(train.isna().sum().sum())}")
print(f"  测试集缺失值: {int(test.isna().sum().sum())}")
print(f"  特征列数: {train.shape[1]}")
print("\n  前 3 行:")
print(train.head(3).round(2).to_string(index=False))

os.makedirs(OUT_DIR, exist_ok=True)
train_path = os.path.join(OUT_DIR, "week02_train_clean.csv")
test_path = os.path.join(OUT_DIR, "week02_test_clean.csv")
train.to_csv(train_path, index=False)
test.to_csv(test_path, index=False)
print(f"\n[文件] 已保存: {train_path}")
print(f"[文件] 已保存: {test_path}")

report += [
    "## 结论",
    f"- 清洗后训练集 {train.shape[0]} 行，测试集 {test.shape[0]} 行，{train.shape[1]} 列",
    "- 所有填充值、IQR 边界、缩放参数均来自训练集",
]
save_text("\n".join(report), "week02_data_report.md")

finish(
    "清洗脚本 + 一页数据报告（每步做了什么、为什么）",
    [
        "缺失值有哪几种类型，分别该怎么处理？",
        "为什么标准化只能在训练集上 fit？",
        "one-hot 编码在什么情况下会让特征爆炸？",
    ],
)
