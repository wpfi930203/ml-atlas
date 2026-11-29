"""
第 10 周 · 综合实战（端到端）
目标：脱离教程，从问题定义到离线评估走完整流程，并留下可复现的产物。

数据：乳腺癌诊断（sklearn 内置，无需下载）。
运行：python code/week10_end_to_end.py
"""
import json
import os
import time

import joblib
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score, confusion_matrix, f1_score, precision_score,
    recall_score, roc_auc_score,
)
from sklearn.model_selection import GridSearchCV, cross_val_predict, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from mlkit import banner, section, finish, OUT_DIR

banner(10, "综合实战：端到端", "问题定义 → 切分 → 建模 → 评估 → 保存 → 复盘")

# ---------------------------------------------------------------- 1. 问题定义
section("1. 问题定义（先写清楚，再写代码）")
print("  业务问题：根据细胞核形态特征，判断肿瘤是恶性还是良性，辅助医生分流。")
print("  标签：0 = 恶性（正例，漏诊代价高），1 = 良性")
print("  成功标准：召回率优先（少漏诊），同时精确率不能太低（减少无谓复查）")
print("  预测时点：活检特征采集之后 —— 所有特征在预测时都拿得到，不存在未来信息。")

data = load_breast_cancer()
X, y = data.data, data.target
X = np.asarray(X, dtype=float)
feature_names = list(data.feature_names)
print(f"\n  数据：{X.shape[0]} 条 × {X.shape[1]} 个特征；恶性 {int((y == 0).sum())} 条")

# ---------------------------------------------------------------- 2. 切分
section("2. 切分与防泄漏")
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
print(f"  训练 {len(y_tr)} 条，测试 {len(y_te)} 条（stratify 保持恶性比例一致）")
print("  所有缩放、调参、阈值选择只在训练集内完成；测试集只在最后用一次。")

# ---------------------------------------------------------------- 3. 建模
section("3. Pipeline + 网格搜索（5 折 CV）")
pipe = Pipeline([
    ("scaler", StandardScaler()),
    ("clf", LogisticRegression(max_iter=5000)),
])
param_grid = {
    "clf__C": [0.1, 1.0, 10.0],
    "clf__class_weight": [None, "balanced"],
}
t0 = time.perf_counter()
gs = GridSearchCV(pipe, param_grid, cv=5, scoring="roc_auc", n_jobs=-1)
gs.fit(X_tr, y_tr)
print(f"  最佳参数: {gs.best_params_}")
print(f"  CV ROC-AUC: {gs.best_score_:.3f}   耗时 {time.perf_counter() - t0:.2f}s")

# ---------------------------------------------------------------- 4. 阈值
section("4. 在训练集的 CV 预测上选阈值（不是测试集）")
oof = cross_val_predict(gs.best_estimator_, X_tr, y_tr, cv=5, method="predict_proba")[:, 1]
best_t, best_f1 = 0.5, -1
for t in np.arange(0.05, 0.96, 0.01):
    p = (oof >= t).astype(int)
    f1 = f1_score(y_tr, p, pos_label=0, zero_division=0)
    if f1 > best_f1:
        best_t, best_f1 = round(float(t), 2), f1
print(f"  训练集 OOF 上 F1 最高的阈值 = {best_t:.2f}（F1={best_f1:.3f}）")
print("  注意：阈值是在训练集的折外预测上选的，测试集没有参与。")

# ---------------------------------------------------------------- 5. 评估
section("5. 测试集最终评估（只评一次）")
model = gs.best_estimator_
proba = model.predict_proba(X_te)[:, 1]
for label, t in (("默认阈值 0.50", 0.5), (f"选定阈值 {best_t:.2f}", best_t)):
    pred = (proba >= t).astype(int)
    cm = confusion_matrix(y_te, pred, labels=[0, 1])
    tp, fn, fp, tn = cm[0, 0], cm[0, 1], cm[1, 0], cm[1, 1]
    print(f"\n  {label}")
    print(f"    TP={tp}  FN={fn}  FP={fp}  TN={tn}")
    print(f"    精确率={precision_score(y_te, pred, pos_label=0):.3f}  "
          f"召回率={recall_score(y_te, pred, pos_label=0):.3f}  "
          f"F1={f1_score(y_te, pred, pos_label=0):.3f}  "
          f"准确率={accuracy_score(y_te, pred):.3f}")

auc = roc_auc_score(y_te, proba)
print(f"\n  ROC-AUC = {auc:.3f}")

# ---------------------------------------------------------------- 6. 保存
section("6. 保存模型（连同阈值和列名，否则无法复现）")
os.makedirs(OUT_DIR, exist_ok=True)
bundle = {
    "model": model,
    "threshold": best_t,
    "feature_names": feature_names,
    "version": "1.0.0",
    "trained_at": time.strftime("%Y-%m-%d %H:%M:%S"),
}
model_path = os.path.join(OUT_DIR, "week10_model.joblib")
joblib.dump(bundle, model_path)
print(f"  [文件] {model_path}")

metrics = {
    "dataset": "breast_cancer",
    "n_train": int(len(y_tr)),
    "n_test": int(len(y_te)),
    "best_params": gs.best_params_,
    "cv_auc": round(float(gs.best_score_), 4),
    "threshold": best_t,
    "test": {
        "accuracy": round(float(accuracy_score(y_te, (proba >= best_t).astype(int))), 4),
        "precision": round(float(precision_score(y_te, (proba >= best_t).astype(int), pos_label=0)), 4),
        "recall": round(float(recall_score(y_te, (proba >= best_t).astype(int), pos_label=0)), 4),
        "f1": round(float(f1_score(y_te, (proba >= best_t).astype(int), pos_label=0)), 4),
        "roc_auc": round(float(auc), 4),
    },
}
metrics_path = os.path.join(OUT_DIR, "metrics.json")
with open(metrics_path, "w", encoding="utf-8") as f:
    json.dump(metrics, f, ensure_ascii=False, indent=2)
print(f"  [文件] {metrics_path}")

# ---------------------------------------------------------------- 7. 复盘
section("7. 上线前还差什么")
print("  - 校准：概率是否可信？（Platt / isotonic）")
print("  - 外部验证：换一家医院的数据还能不能打？")
print("  - 监控：输入分布漂移、召回率按周跟踪")
print("  - 隐私与合规：医疗数据脱敏、审计留痕")
print("  - 人机协同：模型只做分流建议，最终由医生确认")

finish(
    "端到端脚本 + metrics.json + 可加载的 model.joblib",
    [
        "你的标签在预测时点真的拿得到吗？",
        "你的评估方式能反映业务代价吗？",
        "如果上线，最可能怎么坏？",
    ],
)
