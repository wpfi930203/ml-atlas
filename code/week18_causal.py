"""第 18 周 · 因果推断与实验设计（制造业：模温与不良）

目标：用带已知真值的模拟数据，对比朴素对比 / 回归调整(g-computation) / IPW，
      并给出一个可执行的析因实验设计。

运行：python code/week18_causal.py
"""
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression, LogisticRegression

import mlkit

TRUE_EFFECT = 0.03  # 高温让不良率上升 3pp（真值）


def simulate(n=200000, seed=42):
    rng = np.random.default_rng(seed)
    machine = rng.choice(["A", "B", "C"], n, p=[0.4, 0.35, 0.25])
    # 机台影响「是否高温」：C 机台更容易高温
    p_high = np.where(machine == "C", 0.85, np.where(machine == "B", 0.5, 0.15))
    high = (rng.random(n) < p_high).astype(int)
    humidity = rng.normal(55, 9, n)
    # 机台也影响基础不良率（混杂路径）
    base = np.where(machine == "A", 0.03, np.where(machine == "B", 0.07, 0.13))
    p = base + TRUE_EFFECT * high + 0.001 * (humidity - 55)
    p = np.clip(p, 0.01, 0.6)
    y = (rng.random(n) < p).astype(int)
    return pd.DataFrame({"machine": machine, "high_mold": high, "humidity": humidity, "defect": y})


def main():
    mlkit.banner(18, "因果推断与实验设计", "把「相关」剥成「净效应」：混杂、g-computation、IPW")
    df = simulate()
    mlkit.kv("样本", len(df))
    mlkit.kv("真值", f"高温 → 不良 +{TRUE_EFFECT*100:.0f}pp")

    mlkit.section("① 朴素对比（不控制混杂）")
    naive = df[df.high_mold == 1].defect.mean() - df[df.high_mold == 0].defect.mean()
    mlkit.kv("朴素估计", f"{naive*100:+.1f}pp（混入了机台差异）")

    mlkit.section("② 分层：同一机台内比较")
    for m, g in df.groupby("machine"):
        d = g[g.high_mold == 1].defect.mean() - g[g.high_mold == 0].defect.mean()
        mlkit.kv(f"机台 {m}", f"{d*100:+.1f}pp（n={len(g)}）")

    mlkit.section("③ g-computation：结果模型 + 全体反事实")
    X = pd.get_dummies(df[["machine", "humidity"]], drop_first=True).astype(float)
    X_full = X.assign(high_mold=df.high_mold.astype(float))
    # 数据生成过程是「概率上的可加效应」，用线性概率模型做结果模型
    model = LinearRegression().fit(X_full, df.defect)
    X1 = X_full.assign(high_mold=1.0)
    X0 = X_full.assign(high_mold=0.0)
    ate = (model.predict(X1) - model.predict(X0)).mean()
    mlkit.kv("g-computation", f"{ate*100:+.1f}pp")

    mlkit.section("④ IPW：倾向得分加权")
    ps = LogisticRegression(max_iter=1000).fit(X, df.high_mold)
    e = np.clip(ps.predict_proba(X)[:, 1], 1e-3, 1 - 1e-3)
    w = np.where(df.high_mold == 1, 1 / e, 1 / (1 - e))
    ipw = (np.sum(df.defect * df.high_mold * w) / np.sum(df.high_mold * w)
           - np.sum(df.defect * (1 - df.high_mold) * w) / np.sum((1 - df.high_mold) * w))
    mlkit.kv("IPW", f"{ipw*100:+.1f}pp")

    mlkit.section("⑤ 析因实验设计（DOE）")
    mlkit.kv("因素", "模温（高/低）× 保压（高/低）")
    mlkit.kv("每组样本", "每条件 300 模次，共 1200 模次")
    mlkit.kv("随机化", "按机台分层随机，避免机台与条件混淆")
    mlkit.kv("分析", "两因素方差分析，主效应 + 交互项")

    mlkit.finish(
        "三种估计对比 + 2×2 析因实验方案",
        ["混杂和中介，怎么区分？", "g-computation 为什么要对全体 X 平均？", "什么情况下只能做实验？"],
    )


if __name__ == "__main__":
    main()

