"""第 13 周 · XGBoost 与调参（制造业：注塑良率）

目标：从「能跑」到「能用」——用早停决定树数，用随机搜索找深度/学习率，
      并与随机森林基线在同一套切分上对比。

运行：python code/week13_gbdt_tuning.py
"""
import os
import time

import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score
from sklearn.model_selection import RandomizedSearchCV, train_test_split

import mlkit
from mfg_data import make_quality

OUT = os.path.join(mlkit.BASE_DIR, "outputs", "mfg")


def load_quality():
    path = os.path.join(OUT, "mfg_quality.csv")
    if os.path.exists(path):
        return pd.read_csv(path)
    os.makedirs(OUT, exist_ok=True)
    df = make_quality()
    df.to_csv(path, index=False)
    return df


def build_xy(df):
    cat = ["machine", "material_batch", "shift"]
    X = pd.get_dummies(df.drop(columns=["cycle_id", "dim_dev_mm", "defect", "good"]), columns=cat)
    y = df["good"].astype(int)
    return X.astype(float), y


def evaluate(name, model, X_tr, X_te, y_tr, y_te):
    t0 = time.time()
    model.fit(X_tr, y_tr)
    dt = time.time() - t0
    proba = model.predict_proba(X_te)[:, 1]
    pred = (proba >= 0.5).astype(int)
    row = {
        "模型": name,
        "测试准确率": accuracy_score(y_te, pred),
        "不良类 F1": f1_score(y_te, pred, pos_label=0),
        "AUC": roc_auc_score(y_te, proba),
        "训练秒": round(dt, 2),
    }
    return row, proba


def main():
    mlkit.banner(13, "XGBoost 与调参", "用早停与随机搜索，把良率模型从「能跑」推到「能用」")
    df = load_quality()
    X, y = build_xy(df)
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, stratify=y, random_state=42)
    mlkit.kv("样本 / 特征", f"{len(X)} 模次 / {X.shape[1]} 列")
    mlkit.kv("良品率", f"{y.mean():.1%}")

    rows = []
    mlkit.section("基线：随机森林（300 棵，深度 6）")
    rf = RandomForestClassifier(n_estimators=300, max_depth=6, random_state=42, n_jobs=-1)
    row, _ = evaluate("随机森林", rf, X_tr, X_te, y_tr, y_te)
    rows.append(row)
    for k, v in row.items():
        mlkit.kv(k, v)

    mlkit.section("默认 HistGradientBoosting（等价于 GBDT 的现代实现）")
    hgb = HistGradientBoostingClassifier(random_state=42)
    row, _ = evaluate("HGB 默认", hgb, X_tr, X_te, y_tr, y_te)
    rows.append(row)
    for k, v in row.items():
        mlkit.kv(k, v)

    mlkit.section("调参：随机搜索 + 早停（验证集占 15%）")
    base = HistGradientBoostingClassifier(
        early_stopping=True, validation_fraction=0.15, n_iter_no_change=20, random_state=42
    )
    space = {
        "max_depth": [3, 4, 5],
        "learning_rate": [0.05, 0.1, 0.2],
        "l2_regularization": [0.0, 0.5],
        "min_samples_leaf": [10, 20],
    }
    search = RandomizedSearchCV(base, space, n_iter=8, cv=3, scoring="roc_auc", random_state=42, n_jobs=1)
    search.fit(X_tr, y_tr)
    mlkit.kv("最优参数", search.best_params_)
    mlkit.kv("CV AUC", round(search.best_score_, 4))
    row, proba = evaluate("HGB 调参", search.best_estimator_, X_tr, X_te, y_tr, y_te)
    rows.append(row)
    for k, v in row.items():
        mlkit.kv(k, v)

    mlkit.section("对比表")
    tbl = pd.DataFrame(rows)
    print(tbl.to_string(index=False, float_format=lambda x: f"{x:.4f}"))

    mlkit.section("早停说明")
    mlkit.kv("n_iter_", getattr(search.best_estimator_, "n_iter_", "—"))
    mlkit.kv("解读", "n_iter_ 是实际用到的树数；验证集连续 20 轮不降就停，不需要手拍树数。")

    mlkit.finish(
        "调参对比表（控制台）+ 早停曲线（若安装 matplotlib 会自动保存）",
        [
            "为什么「学习率 × 树数」要一起调？",
            "早停的验证集能不能用测试集？",
            "你的调参顺序是什么，为什么先粗后细？",
        ],
    )
    os.makedirs(OUT, exist_ok=True)
    tbl.to_csv(os.path.join(OUT, "week13_tuning_compare.csv"), index=False)
    print("已保存:", os.path.join(OUT, "week13_tuning_compare.csv"))


if __name__ == "__main__":
    main()
