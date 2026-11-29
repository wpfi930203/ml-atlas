"""
第 9 周 · 时间序列入门
目标：理解「不能看见未来」，并会用滞后特征把时序问题转成回归问题。

运行：python code/week09_time_series.py
"""
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error
from sklearn.model_selection import train_test_split

from mlkit import banner, section, finish, save_fig, plt, HAS_MPL

rng = np.random.default_rng(9)

banner(9, "时间序列入门", "趋势 / 季节 / 滞后特征 / 时间切分 / baseline")

# ---------------------------------------------------------------- 造一份日销量
days = 365 * 3
t = np.arange(days)
trend = 120 + 0.06 * t
weekly = 18 * np.sin(2 * np.pi * t / 7 - 1.2)
yearly = 25 * np.sin(2 * np.pi * t / 365.25 - 1.0)
promo = np.zeros(days)
for start in rng.choice(np.arange(30, days - 10, 55), size=14, replace=False):
    promo[start:start + 5] += 38
sales = trend + weekly + yearly + promo + rng.normal(0, 9, days)

df = pd.DataFrame({"date": pd.date_range("2022-01-01", periods=days), "sales": sales})
print(f"  数据 {len(df)} 天（{df['date'].min().date()} ~ {df['date'].max().date()}）")
print(f"  销量范围 {df['sales'].min():.0f} ~ {df['sales'].max():.0f}，均值 {df['sales'].mean():.0f}")
print("  结构：缓慢上升的趋势 + 周周期 + 年周期 + 促销脉冲 + 噪声")

# ---------------------------------------------------------------- 特征
section("把时序转成监督学习：滞后特征 + 日历特征")
d = df.copy()
for lag in (1, 7, 14, 28):
    d[f"lag{lag}"] = d["sales"].shift(lag)
# 滚动统计必须 shift(1)，否则今天的信息会漏进今天的特征
d["roll7"] = d["sales"].shift(1).rolling(7).mean()
d["roll28"] = d["sales"].shift(1).rolling(28).mean()
d["dow"] = d["date"].dt.dayofweek
d["month"] = d["date"].dt.month
d["is_weekend"] = (d["dow"] >= 5).astype(int)
d["doy_sin"] = np.sin(2 * np.pi * d["date"].dt.dayofyear / 365.25)
d["doy_cos"] = np.cos(2 * np.pi * d["date"].dt.dayofyear / 365.25)
d = d.dropna().reset_index(drop=True)
features = [c for c in d.columns if c not in ("date", "sales")]
print(f"  构造出 {len(features)} 个特征: {', '.join(features)}")
print("  关键：lag 和 rolling 都必须来自「昨天及更早」，否则就是数据泄漏。")

# ---------------------------------------------------------------- 时间切分
section("按时间切分：前 80% 训练，后 20% 测试")
cut = int(len(d) * 0.8)
train, test = d.iloc[:cut], d.iloc[cut:]
print(f"  训练 {len(train)} 天（至 {train['date'].iloc[-1].date()}），测试 {len(test)} 天（自 {test['date'].iloc[0].date()}）")

def metrics(y_true, y_pred, name):
    mae = mean_absolute_error(y_true, y_pred)
    rmse = np.sqrt(mean_squared_error(y_true, y_pred))
    mape = np.mean(np.abs((y_true - y_pred) / y_true)) * 100
    print(f"  {name:<22}MAE={mae:>6.2f}  RMSE={rmse:>6.2f}  MAPE={mape:>5.1f}%")
    return mae

print(f"\n  {'模型':<22}{'指标':<10}")
baseline_mae = metrics(test["sales"], test["lag7"], "基线：上周同日")

lin = LinearRegression().fit(train[features], train["sales"])
lin_mae = metrics(test["sales"], lin.predict(test[features]), "线性回归 + 滞后特征")

hgb = HistGradientBoostingRegressor(random_state=42).fit(train[features], train["sales"])
hgb_mae = metrics(test["sales"], hgb.predict(test[features]), "梯度提升 + 滞后特征")

print(f"\n  相对基线，线性模型 MAE 降低 {(1 - lin_mae / baseline_mae):.1%}，梯度提升降低 {(1 - hgb_mae / baseline_mae):.1%}。")
print("  先做 baseline 的意义：如果复杂模型赢不了「上周同日」，它就没有存在价值。")

# ---------------------------------------------------------------- 随机切分的陷阱
section("反例：只用日历特征 + 随机切分，会发生什么")
leak = d.copy()
leak["day_index"] = np.arange(len(leak))
feat2 = ["day_index"]

Xr_tr, Xr_te, yr_tr, yr_te = train_test_split(leak[feat2], leak["sales"], test_size=0.2, random_state=42)
hgb_r = HistGradientBoostingRegressor(random_state=42).fit(Xr_tr, yr_tr)
random_mae = mean_absolute_error(yr_te, hgb_r.predict(Xr_te))

cut2 = int(len(leak) * 0.8)
hgb_t = HistGradientBoostingRegressor(random_state=42).fit(leak[feat2].iloc[:cut2], leak["sales"].iloc[:cut2])
time_mae = mean_absolute_error(leak["sales"].iloc[cut2:], hgb_t.predict(leak[feat2].iloc[cut2:]))

print(f"  随机切分 MAE = {random_mae:.1f}   <- 看起来还能用")
print(f"  时间切分 MAE = {time_mae:.1f}   <- 真实上线时会看到的水平")
print("  只把「第几天」当特征时，随机切分让模型背下每个日期对应的销量，")
print("  时间切分要外推未来，树模型不会外推，误差立刻翻倍——这就是数据泄漏。")

# ---------------------------------------------------------------- 图
if HAS_MPL:
    fig, ax = plt.subplots(figsize=(11, 4.2))
    show = d.iloc[-180:]
    ax.plot(show["date"], show["sales"], color="#1a222c", lw=1.4, label="actual")
    ax.plot(show["date"], show["lag7"], color="#8fa0b1", lw=1, ls="--", label="baseline (lag7)")
    ax.plot(show["date"], hgb.predict(d[features].iloc[-180:]), color="#bf4f28", lw=1.6, label="HistGB")
    ax.axvline(test["date"].iloc[0], color="#1d6b62", ls=":", lw=1.2)
    ax.set_title("Daily sales: last 180 days (dotted line = train/test split)")
    ax.set_ylabel("sales")
    ax.legend(fontsize=8)
    ax.grid(alpha=0.3)
    save_fig(fig, "week09_forecast.png")

finish(
    "预测曲线 + 与 baseline 的误差对比",
    [
        "为什么时序数据不能随机切分？",
        "滞后特征最多能用到第几期，为什么？",
        "移动平均 baseline 有什么用？",
    ],
)
