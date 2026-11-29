"""第 17 周 · 多步时序预测（制造业：产量与需求）

目标：递归 vs 直接两种策略、按 horizon 评估、滚动起点回测、残差分位数区间。

运行：python code/week17_multistep_forecast.py
"""
import os

import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression

import mlkit
from mfg_data import make_daily

OUT = os.path.join(mlkit.BASE_DIR, "outputs", "mfg")
H = 7
FEATS = [f"lag_{k}" for k in range(1, 8)] + ["dow_sin", "dow_cos", "roll_7"]


def load_daily():
    path = os.path.join(OUT, "mfg_daily.csv")
    if os.path.exists(path):
        return pd.read_csv(path)
    os.makedirs(OUT, exist_ok=True)
    d = make_daily()
    d.to_csv(path, index=False)
    return d


def design(df):
    d = df.copy()
    d["dow_sin"] = np.sin(2 * np.pi * (d["day"] % 7) / 7)
    d["dow_cos"] = np.cos(2 * np.pi * (d["day"] % 7) / 7)
    for k in range(1, 8):
        d[f"lag_{k}"] = d["output"].shift(k)
    d["roll_7"] = d["output"].shift(1).rolling(7).mean()
    return d


def main():
    mlkit.banner(17, "多步时序预测", "递归还是直接：horizon、滚动回测与预测区间")
    df = load_daily()
    d = design(df)
    split = len(df) - 60
    mlkit.kv("数据", f"{len(df)} 天，测试最后 60 天，horizon={H}")

    mlkit.section("直接法：每个 horizon 一个模型")
    direct = {}
    for h in range(1, H + 1):
        dd = d.copy()
        dd["y"] = dd["output"].shift(-h)
        tr = dd[(dd["day"] < split)].dropna(subset=FEATS + ["y"])
        te = dd[(dd["day"] >= split) & (dd["day"] < len(df) - h)].dropna(subset=FEATS + ["y"])
        model = LinearRegression().fit(tr[FEATS], tr["y"])
        direct[h] = (model, te)

    mlkit.section("递归法：h=1 模型逐日外推（按起点滚动）")
    d1 = d.copy()
    d1["y"] = d1["output"].shift(-1)
    tr1 = d1[d1["day"] < split].dropna(subset=FEATS + ["y"])
    rec = LinearRegression().fit(tr1[FEATS], tr1["y"])
    rec_err = {h: [] for h in range(1, H + 1)}
    out = df["output"].values
    for origin in range(split - 1, len(df) - H):
        hist = list(out[: origin + 1])
        preds = []
        for step in range(H):
            wd = (origin + step + 1) % 7
            row = {
                "dow_sin": np.sin(2 * np.pi * wd / 7),
                "dow_cos": np.cos(2 * np.pi * wd / 7),
                "roll_7": np.mean(hist[-7:]),
            }
            for k in range(1, 8):
                row[f"lag_{k}"] = hist[-k]
            p = rec.predict(pd.DataFrame([row])[FEATS])[0]
            preds.append(p)
            hist.append(p)
        for h in range(1, H + 1):
            rec_err[h].append(abs(preds[h - 1] - out[origin + h]))

    mlkit.section("分 horizon 误差（测试期）")
    rows = []
    for h in range(1, H + 1):
        model, te = direct[h]
        mae_d = np.abs(model.predict(te[FEATS]) - te["y"]).mean() if len(te) else np.nan
        rows.append({"h": h, "直接MAE": round(mae_d, 1), "递归MAE": round(np.mean(rec_err[h]), 1)})
    tbl = pd.DataFrame(rows)
    print(tbl.to_string(index=False))

    mlkit.section("基线：季节朴素（上周同日）")
    for h in range(1, H + 1):
        idx = d.index[d["day"] >= split]
        idx = idx[idx + h < len(df)]
        truth = out[idx + h]
        pred = out[idx + h - 7]
        mlkit.kv(f"h={h}", f"MAE {np.abs(pred - truth).mean():.1f}")

    mlkit.section("预测区间：残差分位数做安全库存")
    tr7 = d.copy(); tr7["y"] = tr7["output"].shift(-7)
    tr7 = tr7[tr7["day"] < split].dropna(subset=FEATS + ["y"])
    m7 = LinearRegression().fit(tr7[FEATS], tr7["y"])
    resid = tr7["y"] - m7.predict(tr7[FEATS])
    q90 = float(np.quantile(resid, 0.9))
    te7 = d.copy(); te7["y"] = te7["output"].shift(-7)
    te7 = te7[te7["day"] >= split].dropna(subset=FEATS + ["y"])
    upper = m7.predict(te7[FEATS]) + q90
    mlkit.kv("q90 残差", f"{q90:+.1f} 件")
    mlkit.kv("覆盖率", f"{(te7['y'] <= upper).mean():.1%}（理想约 90%）")
    mlkit.kv("用途", "备料按上界而非均值，覆盖需求波动")

    mlkit.finish(
        "分 horizon 回测表 + q90 区间 + 备料建议",
        ["递归法的误差为什么会累积？", "为什么回测要按 horizon 分别评估？", "备料为什么用 q90 而不是均值？"],
    )
    os.makedirs(OUT, exist_ok=True)
    tbl.to_csv(os.path.join(OUT, "week17_horizon_mae.csv"), index=False)
    print("已保存:", os.path.join(OUT, "week17_horizon_mae.csv"))


if __name__ == "__main__":
    main()
