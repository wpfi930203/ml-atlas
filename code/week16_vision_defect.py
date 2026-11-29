"""第 16 周 · 视觉缺陷检测入门（制造业：表面缺陷）

没有真实图片也能理解全链路：合成 4 类 32×32 灰度「缺陷图」，
先做像素基线，再加卷积特征（边缘响应），对比分类效果。

运行：python code/week16_vision_defect.py
"""
import os

import numpy as np
import pandas as pd
from numpy.lib.stride_tricks import sliding_window_view
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

import mlkit

OUT = os.path.join(mlkit.BASE_DIR, "outputs", "mfg")
SIZE = 32
CLASSES = ["良品", "划痕", "缺料", "毛边"]


def make_images(n_per_class=200, seed=42):
    """合成四类灰度图：良品=均匀+噪声；划痕=细亮线；缺料=暗块；毛边=边缘亮斑。"""
    rng = np.random.default_rng(seed)
    X, y = [], []
    for cls in range(4):
        for _ in range(n_per_class):
            img = rng.normal(120, 12, (SIZE, SIZE))
            # 干扰斑点：所有类别都有，逼模型区分「缺陷」与「噪声」
            for _ in range(rng.integers(1, 3)):
                sx, sy = rng.integers(2, SIZE - 2, 2)
                img[sy - 1:sy + 2, sx - 1:sx + 2] += rng.uniform(50, 75)
            if cls == 1:  # 划痕：随机角度的细亮线（亮度与长度随机）
                x0, y0 = rng.integers(4, SIZE - 4, 2)
                length = rng.integers(10, 22)
                ang = rng.uniform(0, np.pi)
                bright = rng.uniform(195, 235)
                for t in range(length):
                    xx = int(x0 + t * np.cos(ang)) % SIZE
                    yy = int(y0 + t * np.sin(ang)) % SIZE
                    img[yy, xx] = bright + rng.normal(0, 8)
            elif cls == 2:  # 缺料：局部暗块
                cx, cy = rng.integers(10, SIZE - 10, 2)
                rad = rng.integers(4, 8)
                yy, xx = np.ogrid[:SIZE, :SIZE]
                mask = (xx - cx) ** 2 + (yy - cy) ** 2 <= rad ** 2
                img[mask] = rng.normal(45, 8, mask.sum())
            elif cls == 3:  # 毛边：边缘附近的亮斑
                side = rng.integers(0, 4)
                cx, cy = rng.integers(6, SIZE - 6, 2)
                if side == 0: cy = rng.integers(1, 5)
                if side == 1: cy = rng.integers(SIZE - 5, SIZE - 1)
                if side == 2: cx = rng.integers(1, 5)
                if side == 3: cx = rng.integers(SIZE - 5, SIZE - 1)
                yy, xx = np.ogrid[:SIZE, :SIZE]
                mask = (xx - cx) ** 2 + (yy - cy) ** 2 <= rng.integers(3, 6) ** 2
                img[mask] = rng.uniform(205, 240) + rng.normal(0, 8)
            X.append(np.clip(img, 0, 255))
            y.append(cls)
    return np.array(X), np.array(y)


def downsample(X, k=4):
    n, h, w = X.shape
    return X.reshape(n, h // k, k, w // k, k).mean(axis=(2, 4)).reshape(n, -1)


def conv_features(X):
    """三个 3×3 卷积核（竖边缘/横边缘/斑点）→ 每张图的响应统计。"""
    kernels = {
        "vertical": np.array([[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], float),
        "horizontal": np.array([[-1, -1, -1], [0, 0, 0], [1, 1, 1]], float),
        "blob": np.array([[1, 1, 1], [1, -8, 1], [1, 1, 1]], float),
    }
    feats = []
    for img in X:
        row = []
        win = sliding_window_view(img, (3, 3))
        for k in kernels.values():
            out = np.einsum("ijkl,kl->ij", win, k)
            iy, ix = np.unravel_index(np.abs(out).argmax(), out.shape)
            row.extend([
                np.abs(out).max(), np.abs(out).mean(), np.abs(out).std(),
                iy / out.shape[0], ix / out.shape[1],
            ])
        feats.append(row)
    return np.array(feats)


def main():
    mlkit.banner(16, "视觉缺陷检测入门", "像素 → 卷积特征 → 分类，以及工业视觉的三大约束")
    X, y = make_images()
    mlkit.kv("图像数量", f"{len(X)} 张，{SIZE}×{SIZE} 灰度")
    mlkit.kv("类别", " / ".join(f"{c}({(y == i).sum()})" for i, c in enumerate(CLASSES)))

    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, stratify=y, random_state=42)

    mlkit.section("基线 A：降采样像素 + 逻辑回归")
    flat = downsample(X_tr, 4), downsample(X_te, 4)
    clf_a = make_pipeline(StandardScaler(), LogisticRegression(max_iter=3000)).fit(flat[0], y_tr)
    pred_a = clf_a.predict(flat[1])
    mlkit.kv("准确率", f"{(pred_a == y_te).mean():.3f}")
    print(classification_report(y_te, pred_a, target_names=CLASSES, digits=3))

    mlkit.section("基线 B：卷积特征（竖/横/斑） + 逻辑回归")
    f_tr, f_te = conv_features(X_tr), conv_features(X_te)
    clf_b = make_pipeline(StandardScaler(), LogisticRegression(max_iter=3000, C=2.0)).fit(f_tr, y_tr)
    pred_b = clf_b.predict(f_te)
    mlkit.kv("准确率", f"{(pred_b == y_te).mean():.3f}")
    print(classification_report(y_te, pred_b, target_names=CLASSES, digits=3))
    print("混淆矩阵（行=真实，列=预测）")
    print(pd.DataFrame(confusion_matrix(y_te, pred_b), index=CLASSES, columns=CLASSES))

    mlkit.section("和迁移学习的关系")
    mlkit.kv("基线 B 相当于", "手工设计了 3 个卷积核（边缘/斑点）")
    mlkit.kv("CNN 的不同", "卷积核不再手写，而是从数据里学；层层堆叠 → 纹理 → 部件")
    mlkit.kv("工业小样本", "常用 ImageNet 预训练 + 只训分类头；按拍摄批次切分验证泛化")

    mlkit.finish(
        "基线混淆矩阵 + 迁移学习方案 + 上线约束清单（延迟/光照/样本）",
        [
            "卷积核在学什么？",
            "为什么工业缺陷常用迁移学习？",
            "换灯管后指标掉了，先查什么？",
        ],
    )


if __name__ == "__main__":
    main()
