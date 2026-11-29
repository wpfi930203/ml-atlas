"""
第 8 周 · 自然语言入门
目标：建立「文本 → 数字」的演进直觉，并跑通一个情感分类基线。

数据：合成商品评论（含否定句与混合评价），不依赖任何下载。
运行：python code/week08_nlp_sentiment.py
"""
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import Pipeline

from mlkit import banner, section, finish, save_fig, save_text, plt, HAS_MPL

rng = np.random.default_rng(5)

banner(8, "自然语言入门", "词袋 / TF-IDF / 字符 n-gram / 情感分类")

# ---------------------------------------------------------------- 合成评论
pos = ["质量很好", "物流很快", "性价比高", "包装精美", "用起来很舒服",
       "客服态度好", "超出预期", "做工扎实", "会回购", "值得推荐", "算不上差"]
neg = ["质量很差", "物流太慢", "性价比低", "包装破损", "用起来很别扭",
       "客服态度差", "低于预期", "做工粗糙", "不会回购", "不推荐",
       "不是很好", "没有想象中好", "不太推荐"]
objects = ["手机", "耳机", "沙发", "咖啡机", "行李箱", "键盘", "台灯", "水杯", "背包", "路由器"]
adv = ["", "真的", "有点", "整体", "说实话"]

def make_review():
    parts, p, n = [], 0, 0
    for _ in range(rng.integers(1, 4)):
        if rng.random() < 0.5:
            parts.append(rng.choice(adv) + rng.choice(pos)); p += 1
        else:
            parts.append(rng.choice(adv) + rng.choice(neg)); n += 1
    text = f"{rng.choice(objects)}{rng.choice(['的', ''])}{'，'.join(parts)}。"
    label = 1 if p > n else (0 if n > p else int(rng.integers(0, 2)))
    if rng.random() < 0.02:            # 2% 标签噪声：真实评论里总有人「口是心非」
        label = 1 - label
    return text, label

texts, labels = zip(*[make_review() for _ in range(900)])
X_tr, X_te, y_tr, y_te = train_test_split(texts, labels, test_size=0.25, random_state=42, stratify=labels)
print(f"  样本 {len(texts)} 条，训练 {len(X_tr)}，测试 {len(X_te)}")
print(f"  正负比例: {np.mean(labels):.2f} / {1 - np.mean(labels):.2f}")
print("\n  示例:")
for t in texts[:3]:
    print("   ", t)

# ---------------------------------------------------------------- 文本 → 数字
section("第一步：TF-IDF 把评论变成向量")
print("  这里用「字符 n-gram」而不是分词：中文分词要额外依赖，字符二元组（如『很好』『不好』）已经够用。")
print("  TF-IDF = 词频 × 逆文档频率：越常见、越没区分度的词，权重越低。")

pipe = Pipeline([
    ("tfidf", TfidfVectorizer(analyzer="char", ngram_range=(1, 2), min_df=2, max_features=20000)),
    ("clf", LogisticRegression(max_iter=2000, C=4.0)),
])

cv = cross_val_score(pipe, X_tr, y_tr, cv=5, scoring="accuracy")
print(f"\n  5 折 CV 准确率: {cv.mean():.3f} ± {cv.std():.3f}")

pipe.fit(X_tr, y_tr)
pred = pipe.predict(X_te)
print(f"  测试集准确率: {accuracy_score(y_te, pred):.3f}")
print("\n" + classification_report(y_te, pred, target_names=["负评", "正评"], digits=3))

cm = confusion_matrix(y_te, pred)
print("  混淆矩阵:")
print("                 预测负评   预测正评")
print(f"  实际负评      {cm[0, 0]:>6}     {cm[0, 1]:>6}")
print(f"  实际正评      {cm[1, 0]:>6}     {cm[1, 1]:>6}")

# ---------------------------------------------------------------- 关键词
section("模型学到了哪些词？（逻辑回归系数）")
vec = pipe.named_steps["tfidf"]
clf = pipe.named_steps["clf"]
names = vec.get_feature_names_out()
coef = clf.coef_[0]
order = np.argsort(coef)
print("  最「负面」的 10 个片段:")
print("   ", " / ".join(names[order[:10]]))
print("  最「正面」的 10 个片段:")
print("   ", " / ".join(names[order[-10:]][::-1]))
print("\n  注意看有没有把『不推荐』和『推荐』分开——字符 n-gram 能部分做到，但否定仍是难点。")

# ---------------------------------------------------------------- 错误分析
section("错误分析：模型在哪翻车")
wrong = [(t, int(a), int(b)) for t, a, b in zip(X_te, y_te, pred) if a != b]
print(f"  共 {len(wrong)} 条判错，抽 5 条看:")
for t, a, b in wrong[:5]:
    print(f"    真实={'正' if a else '负'} 预测={'正' if b else '负'} | {t}")

print("\n  结构性弱点：否定（『不是很好』）、转折（『质量好但物流慢』）——")
print("  词袋把句子当成词的无序集合，而这正是 Transformer 要解决的问题。")

# ---------------------------------------------------------------- 对比 unigram
section("对比：只用一个字 vs 字 + 二元组")
for ng in [(1, 1), (1, 2)]:
    p = Pipeline([
        ("tfidf", TfidfVectorizer(analyzer="char", ngram_range=ng, min_df=2)),
        ("clf", LogisticRegression(max_iter=2000, C=4.0)),
    ])
    s = cross_val_score(p, X_tr, y_tr, cv=5, scoring="accuracy")
    print(f"  ngram={ng}: CV 准确率 {s.mean():.3f} ± {s.std():.3f}")
print("\n  ngram=(1,1) 只看单字，ngram=(1,2) 还能看到二元组合。")
print("  差距通常不大：词袋的瓶颈不在 n 取多大，而在它丢掉了语序和否定范围。")

# ---------------------------------------------------------------- 报告
report = [
    "# 第 8 周 · 情感分类报告",
    "",
    f"- 数据：合成评论 {len(texts)} 条（带 2% 标签噪声）",
    f"- 特征：字符 TF-IDF（1-2 gram），分类器：逻辑回归",
    f"- 5 折 CV：{cv.mean():.3f}",
    f"- 测试集：{accuracy_score(y_te, pred):.3f}",
    "",
    "## 错例",
] + [f"- 真实{'正' if a else '负'} / 预测{'正' if b else '负'}：{t}" for t, a, b in wrong[:8]]
save_text("\n".join(report), "week08_nlp_report.md")

# ---------------------------------------------------------------- 图
if HAS_MPL:
    fig, ax = plt.subplots(figsize=(4.4, 3.8))
    im = ax.imshow(cm, cmap="YlOrBr")
    for i in range(2):
        for j in range(2):
            ax.text(j, i, cm[i, j], ha="center", va="center", fontsize=14,
                    color="#1a222c" if cm[i, j] > cm.max() / 2 else "#bf4f28")
    ax.set_xticks([0, 1], ["pred neg", "pred pos"])
    ax.set_yticks([0, 1], ["true neg", "true pos"])
    ax.set_title("Confusion matrix (char TF-IDF + LR)")
    fig.colorbar(im, ax=ax, fraction=0.046)
    save_fig(fig, "week08_confusion.png")

finish(
    "分类报告 + Top 正负关键词 + 错例分析",
    [
        "TF-IDF 里的 IDF 解决什么问题？",
        "为什么文本任务里线性模型经常很强？",
        "词向量和 one-hot 的本质区别是什么？",
    ],
)
