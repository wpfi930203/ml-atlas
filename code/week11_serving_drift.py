"""
第 11 周 · 模型上线常识
目标：把模型从 notebook 里救出来：能保存、能调用、能发现它变差。

运行：python code/week11_serving_drift.py（建议先跑 week10 生成模型）
"""
import json
import os

import joblib
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, recall_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from mlkit import banner, section, finish, OUT_DIR

banner(11, "模型上线常识", "持久化 / 批量预测 / 数据漂移 / 监控")

# ---------------------------------------------------------------- 加载或训练
model_path = os.path.join(OUT_DIR, "week10_model.joblib")
if os.path.exists(model_path):
    bundle = joblib.load(model_path)
    print(f"  已加载第 10 周模型: {model_path}")
    print(f"  版本 {bundle.get('version')} · 训练于 {bundle.get('trained_at')} · 阈值 {bundle.get('threshold')}")
else:
    print("  未找到第 10 周模型，现场训练一个最小版本（建议先跑 week10）。")
    data = load_breast_cancer()
    X, y = np.asarray(data.data, float), data.target
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
    model = Pipeline([("scaler", StandardScaler()), ("clf", LogisticRegression(max_iter=5000))]).fit(X_tr, y_tr)
    bundle = {"model": model, "threshold": 0.5, "feature_names": list(data.feature_names), "version": "dev"}
    os.makedirs(OUT_DIR, exist_ok=True)
    joblib.dump(bundle, model_path)

model = bundle["model"]
threshold = bundle.get("threshold", 0.5)
feature_names = bundle["feature_names"]

# ---------------------------------------------------------------- 持久化自检
section("1. 保存 / 加载自检：预测必须完全一致")
data = load_breast_cancer()
X, y = np.asarray(data.data, float), data.target
_, X_te, _, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

reloaded = joblib.load(model_path)["model"]
p1 = model.predict_proba(X_te[:8])[:, 1]
p2 = reloaded.predict_proba(X_te[:8])[:, 1]
print(f"  原始模型前 8 条概率: {np.round(p1, 3)}")
print(f"  重新加载后:          {np.round(p2, 3)}")
print(f"  最大差异 = {np.abs(p1 - p2).max():.2e}")

def predict_proba(rows):
    """线上预测函数：只接受特征列，返回概率与按阈值判定的类别。"""
    arr = np.asarray(rows, dtype=float)
    if arr.ndim == 1:
        arr = arr.reshape(1, -1)
    proba = reloaded.predict_proba(arr)[:, 1]
    return proba, (proba >= threshold).astype(int)

proba, pred = predict_proba(X_te[:3])
print("\n  批量预测示例（恶性=0 为正例）：")
for i in range(3):
    print(f"    样本{i + 1}: P(良性)={proba[i]:.3f} -> 判定 {'良性' if pred[i] == 1 else '恶性'}")

# ---------------------------------------------------------------- 漂移检测
section("2. 数据漂移：输入的分布变了，模型会悄悄失效")
def psi(expected, actual, bins=10):
    """Population Stability Index：<0.1 稳定，0.1-0.25 需关注，>0.25 显著漂移。"""
    qs = np.quantile(expected, np.linspace(0, 1, bins + 1))
    qs[0] -= 1e-6
    qs[-1] += 1e-6
    e = np.histogram(expected, qs)[0] / len(expected)
    a = np.histogram(actual, qs)[0] / len(actual)
    e = np.clip(e, 1e-6, None)
    a = np.clip(a, 1e-6, None)
    return float(np.sum((a - e) * np.log(a / e)))

rng = np.random.default_rng(3)
# 模拟「换了检测设备」：前 10 个特征整体放大 1.35 倍，并加入额外噪声
drifted = X_te.copy()
drifted[:, :10] = drifted[:, :10] * 1.35 + rng.normal(0, 0.15, size=drifted[:, :10].shape)

rows = []
for i, name in enumerate(feature_names):
    rows.append((name, psi(X_te[:, i], drifted[:, i])))
rows.sort(key=lambda r: -r[1])

print(f"  {'特征':<26}{'PSI':>8}  状态")
for name, v in rows[:8]:
    flag = "显著漂移" if v > 0.25 else ("需关注" if v > 0.1 else "稳定")
    print(f"  {name:<26}{v:>8.3f}  {flag}")

p_old, pred_old = predict_proba(X_te)
p_new, pred_new = predict_proba(drifted)
print(f"\n  预测为良性的比例：漂移前 {pred_old.mean():.2%} -> 漂移后 {pred_new.mean():.2%}")
print(f"  平均预测概率：     漂移前 {p_old.mean():.3f} -> 漂移后 {p_new.mean():.3f}")

acc_old = accuracy_score(y_te, pred_old)
acc_new = accuracy_score(y_te, pred_new)
rec_old = recall_score(y_te, pred_old, pos_label=0)
rec_new = recall_score(y_te, pred_new, pos_label=0)
print(f"  准确率：{acc_old:.3f} -> {acc_new:.3f}（跌 {(acc_old - acc_new):.3f}）")
print(f"  恶性召回率：{rec_old:.3f} -> {rec_new:.3f}（跌 {rec_old - rec_new:.3f}）")
print("\n  漂移不一定让指标立刻下跌，但它在提醒你：模型看到的分布已经不是训练时的分布。")

# ---------------------------------------------------------------- 报告
report = {
    "model_version": bundle.get("version", "unknown"),
    "threshold": threshold,
    "drift": {
        "top_features": [{"feature": n, "psi": round(v, 3)} for n, v in rows[:5]],
        "positive_rate_before": round(float(pred_old.mean()), 4),
        "positive_rate_after": round(float(pred_new.mean()), 4),
        "accuracy_before": round(float(acc_old), 4),
        "accuracy_after": round(float(acc_new), 4),
    },
    "monitor_next": ["输入分布（PSI）", "预测正例率", "线上召回率 / 人工复核通过率"],
}
report_path = os.path.join(OUT_DIR, "week11_drift_report.json")
with open(report_path, "w", encoding="utf-8") as f:
    json.dump(report, f, ensure_ascii=False, indent=2)
print(f"\n[文件] 已保存: {report_path}")

section("3. 上线最小清单")
print("  [ ] 模型文件 + 阈值 + 特征列名 + 版本号，一起保存")
print("  [ ] 预测函数对输入做校验（列数、顺序、缺失、类型）")
print("  [ ] 记录每次预测的输入摘要与输出，便于事后追溯")
print("  [ ] 监控三个数：输入 PSI、预测正例率、线上业务指标")
print("  [ ] 准备回滚：上一版模型随时可切回")

finish(
    "可加载的模型文件 + 预测函数 + 漂移检查报告",
    [
        "模型文件里应该存哪些东西才能复现预测？",
        "输入的分布变了，模型为什么会失效？",
        "上线后你会监控哪三个数？",
    ],
)
