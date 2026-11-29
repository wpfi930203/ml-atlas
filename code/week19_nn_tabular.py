"""第 19 周 · 深度学习入门（制造业：表格数据）

目标：用 sklearn MLP 演示「标准化 + 嵌入式 one-hot + 早停」，与 GBDT 对比，
      并说明什么条件下 DL 才值得上。

运行：python code/week19_nn_tabular.py
"""
import os
import time

import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler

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


def main():
    mlkit.banner(19, "深度学习入门", "神经元、嵌入与早停：DL 什么时候值得上")
    df = load_quality()
    X = pd.get_dummies(df.drop(columns=["cycle_id", "dim_dev_mm", "defect", "good"]), drop_first=True).astype(float)
    y = df["good"].astype(int)
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, stratify=y, random_state=42)

    mlkit.section("预处理：标准化（MLP 对量纲敏感）")
    sc = StandardScaler().fit(X_tr)
    Xtr, Xte = sc.transform(X_tr), sc.transform(X_te)
    mlkit.kv("特征数", X.shape[1])

    mlkit.section("基线：HistGradientBoosting")
    t0 = time.time()
    hgb = HistGradientBoostingClassifier(random_state=42).fit(X_tr, y_tr)
    t_hgb = time.time() - t0
    pred = hgb.predict(X_te)
    mlkit.kv("准确率", f"{accuracy_score(y_te, pred):.3f}")
    mlkit.kv("不良类 F1", f"{f1_score(y_te, pred, pos_label=0):.3f}")
    mlkit.kv("训练秒", f"{t_hgb:.2f}")

    mlkit.section("MLP：2 隐层 + 早停")
    t0 = time.time()
    mlp = MLPClassifier(hidden_layer_sizes=(64, 32), activation="relu", alpha=1e-4,
                        early_stopping=True, n_iter_no_change=15, max_iter=500, random_state=42)
    mlp.fit(Xtr, y_tr)
    t_mlp = time.time() - t0
    pred_mlp = mlp.predict(Xte)
    mlkit.kv("准确率", f"{accuracy_score(y_te, pred_mlp):.3f}")
    mlkit.kv("不良类 F1", f"{f1_score(y_te, pred_mlp, pos_label=0):.3f}")
    mlkit.kv("训练秒 / 轮数", f"{t_mlp:.2f} / {len(mlp.loss_curve_)}")
    mlkit.kv("损失曲线首尾", f"{mlp.loss_curve_[0]:.3f} → {mlp.loss_curve_[-1]:.3f}")

    mlkit.section("结论：表格数据上 DL 不一定赢")
    mlkit.kv("原因", "表格缺少平移不变性先验；小数据下 DL 方差大；树对单调/异常更稳")
    mlkit.kv("DL 值得上的条件", "大数据、序列/图像结构、多任务共享、端到端可微")

    mlkit.finish(
        "对比表 + 训练曲线 + 「何时用 DL」判断清单",
        ["没有激活函数会怎样？", "嵌入解决 one-hot 的什么问题？", "表格数据为什么树模型常赢？"],
    )
    os.makedirs(OUT, exist_ok=True)
    pd.DataFrame([
        {"模型": "HGB", "准确率": round(accuracy_score(y_te, pred), 4),
         "不良F1": round(f1_score(y_te, pred, pos_label=0), 4), "训练秒": round(t_hgb, 2)},
        {"模型": "MLP", "准确率": round(accuracy_score(y_te, pred_mlp), 4),
         "不良F1": round(f1_score(y_te, pred_mlp, pos_label=0), 4), "训练秒": round(t_mlp, 2)},
    ]).to_csv(os.path.join(OUT, "week19_nn_compare.csv"), index=False)
    print("已保存:", os.path.join(OUT, "week19_nn_compare.csv"))


if __name__ == "__main__":
    main()
