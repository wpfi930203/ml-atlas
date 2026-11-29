"""
第 7 周 · 聚类与降维
目标：在没有标签的情况下做探索，并给每个簇写出可落地的业务解释。

数据：合成的 RFM 客户数据（Recency 最近一次消费、Frequency 消费频次、Monetary 消费金额）。
运行：python code/week07_clustering_pca.py
"""
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler

from mlkit import banner, section, finish, save_fig, plt, HAS_MPL

rng = np.random.default_rng(2024)

banner(7, "聚类与降维", "K-Means + PCA：分群、选 K、写画像")

# ---------------------------------------------------------------- 造数据：3 类客户
n = 420
seg = rng.choice([0, 1, 2], size=n, p=[0.25, 0.45, 0.30])  # 0 高价值 / 1 中坚 / 2 沉睡

recency = np.where(seg == 0, rng.normal(18, 12, n),
          np.where(seg == 1, rng.normal(90, 40, n), rng.normal(240, 60, n)))
frequency = np.where(seg == 0, rng.normal(26, 7, n),
            np.where(seg == 1, rng.normal(11, 4, n), rng.normal(3, 2, n)))
monetary = np.where(seg == 0, rng.normal(9000, 2500, n),
           np.where(seg == 1, rng.normal(3200, 1200, n), rng.normal(700, 400, n)))

df = pd.DataFrame({
    "recency": np.clip(recency, 1, 365).round(0),
    "frequency": np.clip(frequency, 1, 60).round(0),
    "monetary": np.clip(monetary, 50, 20000).round(0),
})
print(f"  客户数 {len(df)}，特征：recency / frequency / monetary")
print(df.describe().round(1).to_string())

# ---------------------------------------------------------------- 标准化的必要性
section("先看看不标准化会怎样")
share = df.var() / df.var().sum()
print("  三个特征在原始尺度下的方差占比:")
for c, v in share.items():
    print(f"    {c:<10}{v:>7.1%}")
raw_km = KMeans(n_clusters=3, random_state=42, n_init=10).fit(df)
raw_profile = df.groupby(raw_km.labels_).mean().round(0).sort_values("monetary")
print("\n  原始尺度聚类后，每个簇的均值:")
print(raw_profile.to_string())
print("\n  三个簇基本是按金额从低到高排的。这次三个维度恰好高度相关，")
print("  所以原始尺度也分得不错；换成真实数据，未必这么走运。")
print("  金额的方差占了 99.9%，距离几乎只由它决定——标准化是更稳妥的默认做法。")

X = StandardScaler().fit_transform(df)
print("\n  标准化后，三个特征对距离的贡献才大致相当。")
print("  注意：轮廓系数不能跨特征空间比较，它只适合在同一个表示里比较 K。")

# ---------------------------------------------------------------- 选 K
section("选 K：肘部法 + 轮廓系数")
rows = []
for k in range(2, 9):
    km = KMeans(n_clusters=k, random_state=42, n_init=10).fit(X)
    rows.append((k, km.inertia_, silhouette_score(X, km.labels_)))
    print(f"  K={k}  簇内平方和={km.inertia_:>8.1f}  轮廓系数={rows[-1][2]:.3f}")

best_k = max(rows, key=lambda r: r[2])[0]
print(f"\n  轮廓系数最高的 K = {best_k}。但最终选几类，还要看业务能不能落地。")
print("  轮廓系数高只说明「分得开」，不说明「分得有意义」。")

# ---------------------------------------------------------------- 聚类 + 画像
section(f"用 K={best_k} 聚类，并给每个簇写画像")
km = KMeans(n_clusters=best_k, random_state=42, n_init=20).fit(X)
df["cluster"] = km.labels_
profile = df.groupby("cluster").agg(
    客户数=("recency", "size"),
    最近消费天数=("recency", "mean"),
    消费频次=("frequency", "mean"),
    消费金额=("monetary", "mean"),
).round(0)
# 按金额从高到低排序，给簇起名字
profile = profile.sort_values("消费金额", ascending=False)
names = ["高价值客户", "成长客户", "沉睡客户", "普通客户", "流失客户", "其他"]
profile.insert(0, "画像", [names[i] if i < len(names) else f"客群{i}" for i in range(len(profile))])
print(profile.to_string())

print("\n  每个簇一句运营建议：")
for idx, row in profile.iterrows():
    if row["消费金额"] > 7000:
        print(f"    {row['画像']}：VIP 维护，专属客服 + 新品优先体验。")
    elif row["最近消费天数"] > 150:
        print(f"    {row['画像']}：召回优先，发大额券，别再推新品。")
    else:
        print(f"    {row['画像']}：提升频次，做连带销售与会员日。")

# ---------------------------------------------------------------- PCA
section("PCA：把 3 维压到 2 维，看看分群是否真的分开")
pca = PCA(n_components=2, random_state=42).fit(X)
X2 = pca.transform(X)
print(f"  两个主成分解释方差比例: {pca.explained_variance_ratio_.round(3)}，合计 {pca.explained_variance_ratio_.sum():.1%}")
print("  主成分是原始特征的线性组合，方向不好直接解释——这是降维的代价。")
for i, comp in enumerate(pca.components_):
    terms = " + ".join(f"{v:+.2f}*{c}" for v, c in zip(comp, df.columns[:3]))
    print(f"  PC{i + 1} = {terms}")

# ---------------------------------------------------------------- 图
if HAS_MPL:
    fig, axes = plt.subplots(1, 2, figsize=(11, 4.4))
    ks = [r[0] for r in rows]
    axes[0].plot(ks, [r[1] for r in rows], "o-", color="#bf4f28", label="inertia")
    axes[0].set_xlabel("K")
    axes[0].set_ylabel("inertia")
    axes[0].set_title("Elbow method")
    axes[0].grid(alpha=0.3)
    ax2 = axes[0].twinx()
    ax2.plot(ks, [r[2] for r in rows], "s--", color="#1d6b62", label="silhouette")
    ax2.set_ylabel("silhouette")
    ax2.legend(loc="upper right")

    for c in sorted(df["cluster"].unique()):
        m = df["cluster"] == c
        axes[1].scatter(X2[m, 0], X2[m, 1], s=18, alpha=0.75, label=f"cluster {c}")
    axes[1].set_xlabel("PC1")
    axes[1].set_ylabel("PC2")
    axes[1].set_title("PCA projection")
    axes[1].legend(fontsize=8)
    axes[1].grid(alpha=0.3)
    save_fig(fig, "week07_clusters.png")

finish(
    "分群图 + 每群画像卡（特征、占比、建议动作）",
    [
        "K-Means 为什么必须先标准化？",
        "轮廓系数高就代表分群有业务意义吗？",
        "PCA 的主成分为什么不好解释？",
    ],
)
