"""第 20 周 · 边缘部署与 MLOps（制造业：产线推理包）

目标：模型 + model_card + 服务函数 + 延迟测量 + 漂移监控 + 版本回滚。

运行：python code/week20_deploy.py
"""
import json
import os
import time

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split

import mlkit
from mfg_data import make_quality

OUT = os.path.join(mlkit.BASE_DIR, "outputs", "mfg")
REG = os.path.join(OUT, "registry")
VERSION = "v1.0.0"
THRESHOLD = 0.30


def load_quality():
    path = os.path.join(OUT, "mfg_quality.csv")
    if os.path.exists(path):
        return pd.read_csv(path)
    os.makedirs(OUT, exist_ok=True)
    df = make_quality()
    df.to_csv(path, index=False)
    return df


def psi(expected, actual, bins=10):
    """群体稳定性指数；expected/actual 为同一特征的样本。"""
    qs = np.quantile(expected, np.linspace(0, 1, bins + 1))
    qs[0], qs[-1] = -np.inf, np.inf
    e = np.histogram(expected, bins=qs)[0] / len(expected)
    a = np.histogram(actual, bins=qs)[0] / len(actual)
    e = np.clip(e, 1e-6, None); a = np.clip(a, 1e-6, None)
    return float(np.sum((a - e) * np.log(a / e)))


def main():
    mlkit.banner(20, "边缘部署与 MLOps", "延迟预算、注册表、漂移监控与回滚")
    df = load_quality()
    feats = ["melt_temp", "mold_temp", "pack_pressure", "pack_time", "cool_time", "humidity"]
    X = df[feats].copy()
    X["machine"] = df["machine"].map({"A": 0, "B": 1, "C": 2})
    y = df["good"].astype(int)
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, stratify=y, random_state=42)

    mlkit.section("① 训练与保存")
    model = HistGradientBoostingClassifier(max_depth=4, learning_rate=0.08, random_state=42).fit(X_tr, y_tr)
    proba = model.predict_proba(X_te)[:, 1]
    mlkit.kv("测试 AUC", f"{roc_auc_score(y_te, proba):.4f}")
    os.makedirs(REG, exist_ok=True)
    joblib.dump(model, os.path.join(REG, f"model_{VERSION}.joblib"))
    card = {
        "version": VERSION, "trained_rows": int(len(X_tr)), "features": list(X.columns),
        "threshold": THRESHOLD, "auc": round(float(roc_auc_score(y_te, proba)), 4),
        "owner": "process-data-team", "rollback_to": None,
    }
    with open(os.path.join(REG, f"model_card_{VERSION}.json"), "w", encoding="utf-8") as f:
        json.dump(card, f, ensure_ascii=False, indent=2)
    mlkit.kv("模型卡", os.path.join(REG, f"model_card_{VERSION}.json"))

    mlkit.section("② 服务函数：校验 + 预测 + 判定")
    def predict_one(row):
        missing = [c for c in card["features"] if c not in row]
        if missing:
            raise ValueError(f"缺少字段: {missing}")
        x = pd.DataFrame([[row[c] for c in card["features"]]], columns=card["features"])
        p = float(model.predict_proba(x)[0, 1])
        return {"prob": round(p, 4), "decision": int(p >= card["threshold"]), "version": VERSION}

    sample = X_te.iloc[0].to_dict()
    out = predict_one(sample)
    mlkit.kv("单条预测", json.dumps(out, ensure_ascii=False))
    try:
        predict_one({"melt_temp": 235})
    except ValueError as e:
        mlkit.kv("校验演示", str(e))

    mlkit.section("③ 延迟：单条 vs 批量")
    rows = [X_te.iloc[i].to_dict() for i in range(100)]
    t0 = time.perf_counter()
    for r in rows:
        predict_one(r)
    single = (time.perf_counter() - t0) / len(rows) * 1000
    batch_X = pd.DataFrame([r for r in rows])[card["features"]]
    t0 = time.perf_counter()
    model.predict_proba(batch_X)
    batch = (time.perf_counter() - t0) / len(rows) * 1000
    mlkit.kv("单条平均", f"{single:.2f} ms（目标 < 40ms）")
    mlkit.kv("批量摊薄", f"{batch:.2f} ms/条")
    mlkit.kv("建议", "单条超预算时先合批，再考虑 ONNX/量化")

    mlkit.section("④ 漂移监控（PSI）")
    drift = X_te.copy()
    drift["melt_temp"] = drift["melt_temp"] + 6          # 模拟新批次整体上移
    for c in ["melt_temp", "mold_temp", "pack_pressure"]:
        v = psi(X_tr[c].values, drift[c].values)
        flag = "⚠ 告警" if v > 0.25 else ("关注" if v > 0.1 else "稳定")
        mlkit.kv(c, f"PSI={v:.3f} {flag}")

    mlkit.section("⑤ 注册表与回滚")
    versions = sorted(f for f in os.listdir(REG) if f.startswith("model_v"))
    mlkit.kv("版本列表", ", ".join(versions))
    mlkit.kv("回滚方式", "把 model_card.rollback_to 指向旧版本，加载旧 joblib 并切流；保留旧文件不覆盖")

    mlkit.finish(
        "可加载模型 + model_card + predict_one + 延迟/漂移报告",
        ["训练与推理环境，差别在哪三处？", "INT8 量化的收益与代价？", "回滚需要准备什么？"],
    )


if __name__ == "__main__":
    main()
