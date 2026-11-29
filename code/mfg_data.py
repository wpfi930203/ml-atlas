"""注塑车间合成数据：贯穿 16 周教程的同一套「智造」案例。

三个数据集（确定性生成，seed 固定，可复现）：
1. 质量数据 mfg_quality.csv —— 3000 模次：机台 / 工艺参数 / 尺寸偏差 / 外观缺陷 / 良品
2. 日产量 mfg_daily.csv   —— 180 天：产量、需求、不良率（含周季节性 + 一次保养停机）
3. 振动数据 mfg_vibration.csv —— 60 天逐小时：主轴振动 RMS、轴承温度（末段渐进退化）

用法：
    python code/mfg_data.py          # 生成 CSV + 打印统计摘要
"""
from __future__ import annotations

import os

import numpy as np
import pandas as pd

OUT = os.path.join(os.path.dirname(__file__), "outputs", "mfg")


def make_quality(n: int = 3000, seed: int = 42) -> pd.DataFrame:
    """注塑成型：工艺参数 -> 尺寸偏差 + 外观缺陷 -> 良品。"""
    rng = np.random.default_rng(seed)
    machine = rng.choice(["A", "B", "C"], n, p=[0.45, 0.35, 0.20])
    melt = rng.normal(235, 4.5, n).clip(220, 250)      # 熔胶温度 ℃
    mold = rng.normal(60, 4.0, n).clip(42, 78)         # 模温 ℃
    pack = rng.normal(75, 6.0, n).clip(50, 100)        # 保压压力 MPa
    ptime = rng.normal(2.4, 0.25, n).clip(1.5, 3.5)    # 保压时间 s
    cool = rng.normal(16, 1.6, n).clip(10, 23)         # 冷却时间 s
    humid = rng.normal(55, 9, n).clip(30, 85)          # 车间湿度 %RH
    batch = rng.choice(["L1", "L2", "L3", "L4"], n, p=[0.40, 0.30, 0.20, 0.10])
    shift = rng.choice(["早班", "中班", "夜班"], n, p=[0.40, 0.35, 0.25])

    m_off = {"A": 0.004, "B": -0.012, "C": 0.018}
    b_off = {"L1": 0.000, "L2": 0.004, "L3": -0.005, "L4": 0.009}
    dim = (
        0.0038 * (mold - 60)
        + 0.0042 * (pack - 75)
        - 0.0045 * (cool - 16)
        + np.array([m_off[m] for m in machine])
        + np.array([b_off[b] for b in batch])
        + rng.normal(0, 0.012, n)
    )
    # 熔胶温度过高 / 湿度过高 / 尺寸偏离越大 → 外观缺陷概率越高
    z = -3.2 + 0.13 * (melt - 235) + 0.06 * (humid - 55) + 7 * np.abs(dim) + 0.5 * (shift == "夜班")
    defect = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(int)
    good = ((np.abs(dim) <= 0.06) & (defect == 0)).astype(int)

    return pd.DataFrame({
        "cycle_id": np.arange(1, n + 1),
        "machine": machine,
        "material_batch": batch,
        "shift": shift,
        "melt_temp": melt.round(1),
        "mold_temp": mold.round(1),
        "pack_pressure": pack.round(1),
        "pack_time": ptime.round(2),
        "cool_time": cool.round(2),
        "humidity": humid.round(1),
        "dim_dev_mm": dim.round(4),
        "defect": defect,
        "good": good,
    })


def make_daily(days: int = 180, seed: int = 7) -> pd.DataFrame:
    """日产量与不良率：趋势 + 周季节 + 保养停机 + 月度波动。"""
    rng = np.random.default_rng(seed)
    t = np.arange(days)
    trend = 1200 + 0.8 * t
    weekly = 90 * np.sin(2 * np.pi * t / 7 + 1.2)
    maintenance = np.where((t >= 96) & (t < 99), -320, 0)
    output = np.round(trend + weekly + rng.normal(0, 45, days) + maintenance)
    demand = np.round(trend * 1.02 + 60 * np.sin(2 * np.pi * t / 30) + rng.normal(0, 50, days))
    defect_rate = 0.06 + 0.02 * np.sin(2 * np.pi * t / 30) + rng.normal(0, 0.008, days)
    return pd.DataFrame({
        "day": t,
        "output": output.astype(int),
        "demand": demand.astype(int),
        "defect_rate": defect_rate.round(4),
    })


def make_vibration(days: int = 60, seed: int = 11) -> pd.DataFrame:
    """主轴振动：60 天逐小时，最后 10 天渐进退化，第 60 天报修。"""
    rng = np.random.default_rng(seed)
    hours = days * 24
    t = np.arange(hours)
    base = 1.2 + 0.0008 * t
    degrade = np.where(t >= 50 * 24, 0.08 * (t - 50 * 24) / 24, 0.0)
    vib = base + degrade + rng.normal(0, 0.06, hours)
    temp = 42 + 0.02 * t + 0.9 * degrade + rng.normal(0, 0.5, hours)
    return pd.DataFrame({
        "hour": t,
        "day": (t / 24).round(2),
        "vib_rms": vib.round(3),
        "bearing_temp": temp.round(2),
    })


def summarize(q: pd.DataFrame, d: pd.DataFrame, v: pd.DataFrame) -> None:
    print("=" * 62)
    print("质量数据 mfg_quality.csv:", len(q), "行")
    print(f"  良品率 {q['good'].mean():.1%} · 外观缺陷率 {q['defect'].mean():.1%}")
    print(f"  尺寸偏差 均值 {q['dim_dev_mm'].mean():+.4f} mm，标准差 {q['dim_dev_mm'].std():.4f} mm")
    print(f"  超差比例 |偏差|>0.06mm：{(q['dim_dev_mm'].abs() > 0.06).mean():.1%}")
    for key in ["machine", "material_batch", "shift"]:
        g = q.groupby(key).agg(良品率=("good", "mean"), 缺陷率=("defect", "mean"),
                               尺寸偏差=("dim_dev_mm", "mean"))
        print(f"  按 {key}：")
        for idx, row in g.iterrows():
            print(f"    {idx:<3} 良品率 {row['良品率']:.1%}  缺陷率 {row['缺陷率']:.1%}  偏差均值 {row['尺寸偏差']:+.4f} mm")
    corr = q[["mold_temp", "pack_pressure", "cool_time", "melt_temp", "humidity", "dim_dev_mm"]].corr()["dim_dev_mm"]
    print("  与尺寸偏差的相关系数：")
    for k in ["mold_temp", "pack_pressure", "cool_time", "melt_temp", "humidity"]:
        print(f"    {k:<14} {corr[k]:+.3f}")
    print("-" * 62)
    print("日产量 mfg_daily.csv:", len(d), "天")
    print(f"  日均产量 {d['output'].mean():.0f} 件，最低 {d['output'].min()} 件（保养停机），需求均值 {d['demand'].mean():.0f}")
    print(f"  不良率均值 {d['defect_rate'].mean():.2%}，最高 {d['defect_rate'].max():.2%}")
    print("-" * 62)
    print("振动数据 mfg_vibration.csv:", len(v), "行")
    for day in [30, 50, 55, 58, 59]:
        seg = v[(v["day"] >= day) & (v["day"] < day + 1)]
        if len(seg):
            print(f"  第 {day} 天：振动 RMS 均值 {seg['vib_rms'].mean():.3f} mm/s，轴承温度 {seg['bearing_temp'].mean():.1f} ℃")
    print("  第 60 天报修（轴承磨损）。预警目标：提前 3 天发现振动抬升。")
    print("=" * 62)


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    q, d, v = make_quality(), make_daily(), make_vibration()
    q.to_csv(os.path.join(OUT, "mfg_quality.csv"), index=False)
    d.to_csv(os.path.join(OUT, "mfg_daily.csv"), index=False)
    v.to_csv(os.path.join(OUT, "mfg_vibration.csv"), index=False)
    summarize(q, d, v)
    print("已写入:", OUT)


if __name__ == "__main__":
    main()
