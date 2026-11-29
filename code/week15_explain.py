"""第 15 周 · 可解释性与工艺归因（制造业：良率）

目标：把「模型觉得」翻译成「工艺能验证的假设」——排列重要性、PDP、单样本归因，
      并明确相关 ≠ 因果。

运行：python code/week15_explain.py
"""
import os

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.model_selection import train_test_split

import mlkit
from mfg_data import make_quality

OUT = os.path.join(mlkit.BASE_DIR, "outputs", "mfg")


def load_quality():
    path = os.path.join(OUT, "mfg_quality.csv")
    if os.path.exists(path):
        return pd.read_csv(path)
    df = make_quality()
    os.makedirs(OUT, exist_ok=True)
    df.to_csv(path, index=False)
    return df


def main():
    mlkit.banner(15, "可解释性与工艺归因", "解释提出假设，实验验证假设")
    df = load_quality()
    num = ["melt_temp", "mold_temp", "pack_pressure", "pack_time", "cool_time", "humidity"]
    X = pd.get_dummies(df[num + ["machine", "material_batch", "shift"]], drop_first=True)
    y = df["good"].astype(int)
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, stratify=y, random_state=42)

    mlkit.section("训练一个可解释的树模型")
    model = RandomForestClassifier(n_estimators=300, max_depth=6, random_state=42, n_jobs=-1).fit(X_tr, y_tr)
    mlkit.kv("测试准确率", f"{model.score(X_te, y_te):.3f}")
    mlkit.kv("全判良品基线", f"{y_te.mean():.3f}")

    mlkit.section("排列重要性（打乱一列，看指标掉多少）")
    r = permutation_importance(model, X_te, y_te, n_repeats=8, random_state=42, n_jobs=-1)
    imp = pd.Series(r.importances_mean, index=X.columns).sort_values(ascending=False)
    for name, val in imp.head(6).items():
        mlkit.kv(name, f"{val:+.4f}")

    mlkit.section("部分依赖（PDP）：保压与不良率的关系")
    grid = np.linspace(df["pack_pressure"].quantile(0.05), df["pack_pressure"].quantile(0.95), 9)
    Xp = X_te.copy()
    rows = []
    for g in grid:
        Xp["pack_pressure"] = g
        rows.append((round(float(g), 1), 1 - model.predict_proba(Xp)[:, 1].mean()))
    pdp = pd.DataFrame(rows, columns=["保压 MPa", "平均不良概率"])
    print(pdp.to_string(index=False))
    best = pdp.loc[pdp["平均不良概率"].idxmin()]
    mlkit.kv("历史最优区间", f"保压 ≈ {best['保压 MPa']} MPa（平均不良概率 {best['平均不良概率']:.3f}）")
    mlkit.kv("注意", "这是「历史数据里」的相关区间，不是「调过去就一定更好」的因果结论。")

    mlkit.section("单样本归因（遮挡法近似 SHAP）")
    risk = 1 - model.predict_proba(X_te)[:, 1]
    idx = int(np.argmax(risk))                 # 挑测试集里风险最高的模次
    x = X_te.iloc[[idx]]
    base_p = float(risk[idx])                  # 不良概率
    med = X_te.median()
    contrib = []
    for col in ["pack_pressure", "mold_temp", "melt_temp", "cool_time"]:
        probe = x.copy()
        probe[col] = med[col]
        contrib.append((col, base_p - (1 - model.predict_proba(probe)[:, 1][0])))
    mlkit.kv("该模不良概率", f"{base_p:.3f}")
    for col, c in sorted(contrib, key=lambda t: -abs(t[1])):
        mlkit.kv(f"  {col} 贡献", f"{c:+.3f}")
    mlkit.kv("解读", "正贡献=推高不良概率；这是模型行为，不是「调它就能降」的因果效应。")

    mlkit.finish(
        "归因报告（重要性 + PDP + 单样本）+ 3 个可执行实验设计",
        [
            "排列重要性比不纯度重要性好在哪？",
            "SHAP 能直接指导调参吗？",
            "共线性下重要性会怎样？",
        ],
    )
    os.makedirs(OUT, exist_ok=True)
    imp.to_csv(os.path.join(OUT, "week15_importance.csv"), header=["importance"])
    pdp.to_csv(os.path.join(OUT, "week15_pdp_pack_pressure.csv"), index=False)
    print("已保存:", os.path.join(OUT, "week15_importance.csv"))


if __name__ == "__main__":
    main()
