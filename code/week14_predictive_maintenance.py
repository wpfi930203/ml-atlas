"""第 14 周 · 预测性维护（制造业：主轴振动）

目标：没有坏样本也能预警——基线 z 分数 + 滚动统计 + Isolation Forest，
      并评估「提前量」与「误报率」这对核心指标。

运行：python code/week14_predictive_maintenance.py
"""
import os

import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest

import mlkit
from mfg_data import make_vibration

OUT = os.path.join(mlkit.BASE_DIR, "outputs", "mfg")


def load_vibration():
    path = os.path.join(OUT, "mfg_vibration.csv")
    if os.path.exists(path):
        return pd.read_csv(path)
    os.makedirs(OUT, exist_ok=True)
    v = make_vibration()
    v.to_csv(path, index=False)
    return v


def main():
    mlkit.banner(14, "预测性维护", "从振动里提前发现退化：提前量 + 误报率")
    v = load_vibration()
    v = v.sort_values("hour").reset_index(drop=True)

    mlkit.section("数据概览")
    mlkit.kv("小时数 / 天数", f"{len(v)} / {v['day'].max():.0f}")
    base = v[v["day"] < 30]
    mu, sd = base["vib_rms"].mean(), base["vib_rms"].std()
    mlkit.kv("基线期（前 30 天）", f"μ={mu:.3f}，σ={sd:.3f}")
    mlkit.kv("第 60 天", "报修：轴承磨损（计划检修本可避免）")

    mlkit.section("特征：滚动均值 + z 分数")
    v["roll_6h"] = v["vib_rms"].rolling(6, min_periods=1).mean()
    v["z"] = (v["roll_6h"] - mu) / sd
    v["z_raw"] = (v["vib_rms"] - mu) / sd
    mlkit.kv("已构造", "roll_6h（6 小时滚动均值）、z（基于滚动均值）")

    mlkit.section("阈值扫描：提前量与误报")
    rows = []
    for thr in [4, 5, 6, 8, 10]:
        alarms = v[v["z"] > thr]
        alarm_days = sorted(alarms["day"].unique())
        first = alarm_days[0] if alarm_days else None
        lead = round(60 - first, 1) if first else 0
        false_alarms = int(len(alarms[alarms["day"] < 45]))
        rows.append({"阈值 z": thr, "首次报警天": first, "提前量(天)": lead, "基线期误报条数": false_alarms})
    tbl = pd.DataFrame(rows)
    print(tbl.to_string(index=False))
    best = tbl[(tbl["提前量(天)"] >= 3) & (tbl["基线期误报条数"] <= 4)]
    mlkit.kv("建议", "优先选「提前量≥3 天且基线误报少」的阈值" + (f"：z={int(best.iloc[0]['阈值 z'])}" if len(best) else ""))

    mlkit.section("无监督补充：Isolation Forest（只用前 40 天健康数据训练）")
    feats = ["vib_rms", "bearing_temp", "roll_6h"]
    base = v[v["day"] < 40]          # 特征构造后重新取基线，避免拿到旧切片
    iso = IsolationForest(contamination=0.02, random_state=42)
    iso.fit(base[feats])
    v["iso"] = iso.predict(v[feats])
    flagged = v[(v["iso"] == -1) & (v["day"] >= 40)]
    mlkit.kv("后 20 天被标记", f"{len(flagged)} 条，覆盖天数 {flagged['day'].astype(int).nunique()}")
    mlkit.kv("首次标记天", f"{int(flagged['day'].min())}" if len(flagged) else "—")

    mlkit.section("第 55 天与第 59 天的手算对照")
    for d in [55, 59]:
        seg = v[(v["day"] >= d) & (v["day"] < d + 1)]
        z = (seg["vib_rms"].mean() - mu) / sd
        mlkit.kv(f"第 {d} 天", f"均值 {seg['vib_rms'].mean():.3f} → z={z:.1f}")

    mlkit.finish(
        "预警阈值表（提前量/误报）+ 无监督标记结果",
        [
            "为什么故障预测常用无监督？",
            "基线为什么只能用「前 30 天」？",
            "提前量与误报率怎么权衡？",
        ],
    )
    os.makedirs(OUT, exist_ok=True)
    tbl.to_csv(os.path.join(OUT, "week14_thresholds.csv"), index=False)
    print("已保存:", os.path.join(OUT, "week14_thresholds.csv"))


if __name__ == "__main__":
    main()
