/* ============================================================
   ML Atlas 数据层
   - stages: 6 个阶段（知识地图列）
   - nodes: 概念地图节点（位置 + 讲解）
   - edges: 概念之间的连线
   - weeks: 12 周路径
   - signals: 识别信号表
   纯静态数据，file:// 直接打开可用。
   ============================================================ */

window.ML = (function () {
  const stages = [
    { id: "base", num: "01", name: "全景骨架", en: "FOUNDATION", color: "#c9b78c", weeks: "第 1–2 周" },
    { id: "data", num: "02", name: "数据分析", en: "DATA", color: "#8d9152", weeks: "第 2 周" },
    { id: "sup", num: "03", name: "监督学习", en: "SUPERVISED", color: "#d06a3f", weeks: "第 3–6 周" },
    { id: "unsup", num: "04", name: "无监督", en: "UNSUPERVISED", color: "#3b8d82", weeks: "第 7 周" },
    { id: "dl", num: "05", name: "深度学习", en: "DEEP LEARNING", color: "#5b8cba", weeks: "第 8–9 周" },
    { id: "eval", num: "06", name: "评估与工程", en: "EVALUATION", color: "#d3a548", weeks: "全程" }
  ];

  /* 节点：col 列（0-5），row 行；w 为相关周次 */
  const nodes = [
    /* ---------- 01 全景骨架 ---------- */
    {
      id: "ml", col: 0, row: 0, stage: "base", w: [1],
      title: "机器学习", en: "Machine Learning",
      desc: "不把规则写死，而是让程序从数据里把规律「学」出来，再拿去预测新数据。",
      when: "规则说不清、或者规则多到写不完时（识别图片、判断流失、推荐商品）。",
      trap: "规则明确且稳定的场景，硬上 ML 反而更贵更不可控。先问：这个问题的规则真的写不出来吗？",
      rel: ["data", "label", "split"]
    },
    {
      id: "data", col: 0, row: 1, stage: "base", w: [1, 2],
      title: "数据与特征", en: "Data & Features",
      desc: "一行是一条样本，一列是一个特征（可测量的属性），模型只能看见你喂给它的列。",
      when: "任何项目的起点：先搞清楚每一列是什么、怎么来的、预测时拿不拿得到。",
      trap: "特征多 ≠ 信息多。无关特征会稀释距离、增加过拟合，还拖慢训练。",
      rel: ["label", "feng", "missing"]
    },
    {
      id: "label", col: 0, row: 2, stage: "base", w: [1],
      title: "标签", en: "Label / Target",
      desc: "你想预测的那个答案 y。有标签走监督学习，没标签走无监督学习。",
      when: "立项第一步：确认标签定义、由谁标注、预测时点之后才产生的信息一律不能当特征。",
      trap: "用「结果发生后才有的信息」做特征，是最常见也最致命的数据泄漏。",
      rel: ["ml", "leakage", "linreg"]
    },
    {
      id: "split", col: 0, row: 3, stage: "base", w: [1],
      title: "训练 / 验证 / 测试", en: "Train / Val / Test",
      desc: "训练集学参数，验证集选超参，测试集只在最后评一次，模拟「面对没见过的新数据」。",
      when: "每个项目开头就切好，之后所有调参都只看验证集。",
      trap: "拿测试集反复调参，等于把测试集偷偷变成了训练集，指标会虚高。",
      rel: ["overfit", "cv", "leakage"]
    },
    {
      id: "overfit", col: 0, row: 4, stage: "base", w: [1, 3, 6],
      title: "过拟合", en: "Overfitting",
      desc: "模型把训练集的噪声也背了下来：训练分很高，验证分明显掉下来。",
      when: "只要训练分与验证分差距大，就先怀疑它，而不是继续加模型复杂度。",
      trap: "过拟合的反面不是「更复杂的模型」，而是更多数据、更强正则、更简单的模型。",
      rel: ["biasvar", "reg", "cv"]
    },
    {
      id: "biasvar", col: 0, row: 5, stage: "base", w: [1, 3],
      title: "偏差 - 方差", en: "Bias–Variance",
      desc: "欠拟合＝偏差大（模型太笨），过拟合＝方差大（模型太敏感）。它决定你下一步该补哪边。",
      when: "效果不好时先做判断：训练分也低 → 补模型/补特征；训练高验证低 → 加数据/正则。",
      trap: "两头都差时，先别调参；先检查数据和特征，八成问题不在模型。",
      rel: ["overfit", "reg", "feng"]
    },

    /* ---------- 02 数据分析 ---------- */
    {
      id: "missing", col: 1, row: 0, stage: "data", w: [2],
      title: "缺失值", en: "Missing Values",
      desc: "先问「为什么缺」，再决定删、填、还是把「缺失」本身当成一个特征。",
      when: "任何真实数据。缺失比例低可删行，比例高要填，缺失有业务含义时保留标记。",
      trap: "无脑用均值填充会抹掉分布、低估方差；时间序列更不能拿未来值回填。",
      rel: ["data", "feng"]
    },
    {
      id: "outlier", col: 1, row: 1, stage: "data", w: [2],
      title: "异常值", en: "Outliers",
      desc: "先分清是录入错误，还是真实存在的极端样本；前者修正，后者可能正是你要找的信号。",
      when: "建模前用箱线图/分位数扫一遍，别让一个错误值带偏均值与回归线。",
      trap: "把异常值一律删掉，可能删掉了欺诈、故障、大客户——而这些往往才是业务重点。",
      rel: ["data", "anomaly"]
    },
    {
      id: "scale", col: 1, row: 2, stage: "data", w: [2, 7],
      title: "标准化 / 归一化", en: "Scaling",
      desc: "把不同量纲的特征拉到同一尺度。距离类、梯度类模型对尺度极其敏感。",
      when: "KNN、SVM、KMeans、PCA、带正则的线性模型必须做；树模型不需要。",
      trap: "用全量数据算均值方差再切分＝数据泄漏。缩放器只能在训练集上 fit。",
      rel: ["knn", "kmeans", "pca"]
    },
    {
      id: "encode", col: 1, row: 3, stage: "data", w: [2],
      title: "类别编码", en: "Encoding",
      desc: "把文字类别变成数字：有序类别用序号，无序类别用 one-hot，高基数类别要另想办法。",
      when: "出现城市、渠道、品类这类字符串列时。",
      trap: "给无序类别硬编 1/2/3，会凭空造出「大小关系」，线性模型会被误导。",
      rel: ["feng", "linreg"]
    },
    {
      id: "text", col: 1, row: 4, stage: "data", w: [8],
      title: "文本表示", en: "Text → Vector",
      desc: "文本变数字的三级跳：词袋 → TF-IDF → 词向量。TF-IDF 至今是极强的基线。",
      when: "做评论分类、工单归类、关键词抽取时，先跑通 TF-IDF + 线性模型。",
      trap: "一上来就上大模型，往往不如 TF-IDF + 逻辑回归稳、快、可解释。",
      rel: ["logreg", "embed"]
    },
    {
      id: "feng", col: 1, row: 5, stage: "data", w: [2, 6, 10],
      title: "特征工程", en: "Feature Engineering",
      desc: "用业务理解造出更有信息量的列：比率、时间差、聚合、交叉。它常常比换模型更有效。",
      when: "模型效果进入平台期时，优先回头造特征，而不是继续调参。",
      trap: "为了让离线指标好看而造「未来信息」特征，是数据泄漏的重灾区。",
      rel: ["fselect", "missing", "leakage"]
    },
    {
      id: "fselect", col: 1, row: 6, stage: "data", w: [5, 6],
      title: "特征选择", en: "Feature Selection",
      desc: "从几十上百列里挑出真正有信息的：过滤法（相关性）、包裹法、嵌入法（树重要性、L1）。",
      when: "特征远多于样本，或模型太慢、太不稳定时。",
      trap: "在切分之前用全量数据做特征选择，也会泄漏；选择必须放进交叉验证里。",
      rel: ["feng", "reg", "rf"]
    },
    {
      id: "leakage", col: 1, row: 7, stage: "data", w: [2, 10],
      title: "数据泄漏", en: "Data Leakage",
      desc: "训练时用到了预测时拿不到的信息，离线指标漂亮得不像话，上线立刻打回原形。",
      when: "任何时候看到「准确率 99%」都先查一遍：切分对不对、特征是不是未来信息。",
      trap: "典型来源：先标准化再切分、用未来销量算特征、把 ID 类列喂进模型。",
      rel: ["split", "feng", "label"]
    },

    /* ---------- 03 监督学习 ---------- */
    {
      id: "linreg", col: 2, row: 0, stage: "sup", w: [3],
      title: "线性回归", en: "Linear Regression",
      desc: "用一条直线（超平面）拟合连续目标，损失是均方误差，可用梯度下降或闭式解求解。",
      when: "预测价格、销量、时长等连续值；也是理解「损失函数」的最佳入口。",
      trap: "关系明显非线性时还硬用直线，会得出「特征不重要」的错误结论。",
      rel: ["logreg", "feng", "biasvar"]
    },
    {
      id: "logreg", col: 2, row: 1, stage: "sup", w: [4, 8],
      title: "逻辑回归", en: "Logistic Regression",
      desc: "线性打分后接 sigmoid 变成概率，是二分类的默认基线，阈值可调、系数可解释。",
      when: "需要概率输出、需要解释每个特征方向、或文本高维稀疏特征时。",
      trap: "它只能画一条线性边界；特征没做好，再怎么调参也救不回来。",
      rel: ["linreg", "cm", "svm"]
    },
    {
      id: "tree", col: 2, row: 2, stage: "sup", w: [5],
      title: "决策树", en: "Decision Tree",
      desc: "一串 if-else 把空间切成方块，可解释、能处理非线性、不怕量纲。",
      when: "需要向业务解释规则，或作为集成的基模型。",
      trap: "单棵树极容易过拟合，必须限制深度/叶子样本数，或直接换集成。",
      rel: ["rf", "gbdt", "fselect"]
    },
    {
      id: "rf", col: 2, row: 3, stage: "sup", w: [5],
      title: "随机森林", en: "Random Forest",
      desc: "许多棵去相关的树投票/平均，方差大幅下降，调参少、抗噪、还能给特征重要性。",
      when: "表格数据不知道选什么时的第一基线；样本不多、特征混杂时尤其稳。",
      trap: "它很强但通常不是最强；别停在随机森林就不再试梯度提升。",
      rel: ["tree", "gbdt", "fselect"]
    },
    {
      id: "gbdt", col: 2, row: 4, stage: "sup", w: [5, 10],
      title: "梯度提升", en: "XGBoost / LightGBM",
      desc: "一棵接一棵地拟合上一轮的残差，偏差持续下降，是表格数据竞赛与工业界的主力。",
      when: "追求表格数据最高效果，且愿意花时间调学习率、树深、正则。",
      trap: "默认参数就可能过拟合小数据；不做早停和验证，分数会骗你。",
      rel: ["rf", "tune", "overfit"]
    },
    {
      id: "svm", col: 2, row: 5, stage: "sup", w: [6],
      title: "支持向量机", en: "SVM",
      desc: "找一条「间隔最大」的分界线，核函数可把非线性问题映射到高维变得可分。",
      when: "中小规模、高维稀疏（文本）、样本量不大时表现好。",
      trap: "样本上万后训练很慢，且必须标准化、必须调 C 与核参数。",
      rel: ["logreg", "scale", "knn"]
    },
    {
      id: "knn", col: 2, row: 6, stage: "sup", w: [3],
      title: "K 近邻", en: "K-Nearest Neighbors",
      desc: "不训练，预测时看最近的 K 个邻居投票。是「相似的人做相似的事」的最直白实现。",
      when: "小数据、可解释的相似度检索、推荐冷启动的基线。",
      trap: "对量纲和无关特征极敏感，必须标准化；预测时要扫全库，大数据很慢。",
      rel: ["scale", "kmeans", "linreg"]
    },
    {
      id: "ts", col: 2, row: 7, stage: "sup", w: [9],
      title: "时间序列", en: "Time Series",
      desc: "按时间顺序预测：趋势、季节性、滞后项。核心约束是「不能看见未来」。",
      when: "销量、流量、股价、设备传感器等带时间戳的预测。",
      trap: "随机切分会让未来信息漏进训练；必须用时间切分或滚动验证。",
      rel: ["split", "feng", "cv"]
    },

    /* ---------- 04 无监督 ---------- */
    {
      id: "kmeans", col: 3, row: 0, stage: "unsup", w: [7],
      title: "K-Means", en: "K-Means",
      desc: "反复「分配到最近中心 → 重算中心」，把样本分成 K 个球形簇。",
      when: "客户分群、图像压缩、给数据打粗标签；需要快速、可解释的分组。",
      trap: "K 要自己选（肘部法/轮廓系数），对非球形簇和不同密度无力，且必须先标准化。",
      rel: ["hier", "pca", "scale"]
    },
    {
      id: "hier", col: 3, row: 1, stage: "unsup", w: [7],
      title: "层次聚类", en: "Hierarchical Clustering",
      desc: "不断合并最近的簇，产出树状图，可以事后决定切几刀。",
      when: "样本量不大、想要「分层的族群结构」而不是一个 K。",
      trap: "O(n²) 起步，大数据跑不动；合并不可撤销，早期错误无法修正。",
      rel: ["kmeans", "pca"]
    },
    {
      id: "pca", col: 3, row: 2, stage: "unsup", w: [7],
      title: "PCA", en: "Principal Component Analysis",
      desc: "找方差最大的几个正交方向，把高维数据压到低维，同时去掉相关性。",
      when: "特征太多、共线性严重、需要二维/三维可视化或去噪时。",
      trap: "主成分是原特征的线性组合，可解释性会下降；必须先标准化。",
      rel: ["tsne", "kmeans", "scale"]
    },
    {
      id: "tsne", col: 3, row: 3, stage: "unsup", w: [7],
      title: "t-SNE", en: "t-SNE / UMAP",
      desc: "非线性降维，专门用来把高维数据的局部邻域画到二维平面上看。",
      when: "只想「看一眼」高维数据有没有结构、簇是否分开。",
      trap: "簇间距离和簇大小没有意义，不能当特征喂给模型，也不能据此下结论。",
      rel: ["pca", "kmeans"]
    },
    {
      id: "anomaly", col: 3, row: 4, stage: "unsup", w: [7, 11],
      title: "异常检测", en: "Anomaly Detection",
      desc: "在几乎没有标签的情况下找出「不像大多数」的样本：孤立森林、One-Class SVM、密度法。",
      when: "欺诈、故障、入侵、质量异常——正例极少、标注昂贵。",
      trap: "异常 ≠ 错误。阈值定多严，取决于你能承受多少误报。",
      rel: ["outlier", "kmeans", "deploy"]
    },

    /* ---------- 05 深度学习 ---------- */
    {
      id: "nn", col: 4, row: 0, stage: "dl", w: [11],
      title: "神经网络", en: "Neural Network",
      desc: "多层线性变换 + 非线性激活，理论上能逼近任意连续函数；靠反向传播与梯度下降训练。",
      when: "数据量大、模式复杂（图像/语音/文本），或需要端到端学习特征时。",
      trap: "表格小数据上，调好的梯度提升通常不输神经网络，还更省事。",
      rel: ["cnn", "rnn", "embed"]
    },
    {
      id: "cnn", col: 4, row: 1, stage: "dl", w: [11],
      title: "CNN", en: "Convolutional NN",
      desc: "用卷积核扫局部区域，共享权重抓边缘→纹理→部件，天然适合网格结构数据。",
      when: "图像分类、检测、分割，以及一维信号（心电图、振动、音频频谱）。",
      trap: "小样本硬训 CNN 不如用预训练模型微调；数据增强往往比换结构更有效。",
      rel: ["nn", "transfer"]
    },
    {
      id: "rnn", col: 4, row: 2, stage: "dl", w: [11],
      title: "RNN / Transformer", en: "Sequence Models",
      desc: "处理有序序列：RNN 逐 token 传递状态，Transformer 用注意力直接建模任意位置的关系。",
      when: "文本、语音、日志、时序等序列建模；Transformer 已是文本与多模态主干。",
      trap: "序列模型很吃数据和算力；小任务上，特征工程 + 线性模型仍是合理起点。",
      rel: ["embed", "nn", "ts"]
    },
    {
      id: "embed", col: 4, row: 3, stage: "dl", w: [8, 11],
      title: "词嵌入", en: "Embedding",
      desc: "把词/物品映射成稠密向量，语义相近的向量距离也近，是深度模型处理离散符号的入口。",
      when: "文本分类、语义检索、推荐召回；也可以给类别特征做嵌入。",
      trap: "嵌入会继承训练语料的偏见；小语料上自己训嵌入，不如用预训练向量。",
      rel: ["text", "rnn", "transfer"]
    },
    {
      id: "transfer", col: 4, row: 4, stage: "dl", w: [11, 12],
      title: "迁移学习", en: "Transfer Learning",
      desc: "拿别人在海量数据上训好的模型，冻结大部分层、只微调最后几层，小数据也能用好模型。",
      when: "你的数据只有几百几千条，但任务与预训练任务相近（图像/文本）。",
      trap: "领域差太远时，冻结层反而拖后腿；学习率要小，别把预训练权重冲掉。",
      rel: ["cnn", "embed", "deploy"]
    },

    /* ---------- 06 评估与工程 ---------- */
    {
      id: "cm", col: 5, row: 0, stage: "eval", w: [4],
      title: "混淆矩阵", en: "Confusion Matrix",
      desc: "把预测结果摊成 TP / FP / FN / TN 四格，所有分类指标都从这里长出来。",
      when: "任何分类任务，先看矩阵再看单一指标。",
      trap: "只看准确率会掩盖问题：99 个正常 + 1 个欺诈，全判正常也有 99% 准确率。",
      rel: ["prf", "rocauc"]
    },
    {
      id: "prf", col: 5, row: 1, stage: "eval", w: [4],
      title: "精确率 / 召回率 / F1", en: "Precision / Recall / F1",
      desc: "精确率＝报出来的里有多少是真的；召回率＝真的里被抓到多少；F1 是两者调和平均。",
      when: "类别不平衡、或误报与漏报代价不同时（漏诊 vs 误诊、骚扰拦截 vs 漏拦）。",
      trap: "没有「哪个指标更重要」的通用答案，它取决于业务愿意承担哪种错误。",
      rel: ["cm", "rocauc", "tune"]
    },
    {
      id: "rocauc", col: 5, row: 2, stage: "eval", w: [4],
      title: "ROC-AUC", en: "ROC / AUC",
      desc: "扫遍所有阈值，画 TPR 对 FPR 的曲线；AUC 是「随机正样本排在负样本前面」的概率。",
      when: "比较模型排序能力、且正负样本相对均衡时。",
      trap: "极不平衡时 ROC 会过于乐观，改看 PR 曲线与 PR-AUC。",
      rel: ["prf", "cm"]
    },
    {
      id: "cv", col: 5, row: 3, stage: "eval", w: [6, 9],
      title: "交叉验证", en: "Cross Validation",
      desc: "把数据轮流当验证集，用多次结果的平均与波动来评估模型，比单次切分稳得多。",
      when: "数据量不大、需要比较模型或调参时；时序数据用滚动/时间序列切分。",
      trap: "先对全量数据做特征选择/缩放再做 CV，依然会泄漏；一切预处理都要进 pipeline。",
      rel: ["split", "tune", "reg"]
    },
    {
      id: "reg", col: 5, row: 4, stage: "eval", w: [6],
      title: "正则化", en: "Regularization",
      desc: "在损失里加惩罚项压制过大的系数：L2 让权重平滑，L1 还能把部分权重压成 0。",
      when: "特征多、样本少、模型方差大时；从强到弱扫一遍正则强度。",
      trap: "正则强度是超参数，必须用验证集/CV 选；在训练集上选必然偏向弱正则。",
      rel: ["overfit", "tune", "cv"]
    },
    {
      id: "tune", col: 5, row: 5, stage: "eval", w: [6],
      title: "调参", en: "Hyperparameter Tuning",
      desc: "网格搜索、随机搜索、贝叶斯优化。先调影响大的（学习率、树深、正则强度）。",
      when: "模型与特征基本定型、且评估方式可信之后。",
      trap: "调参救不了烂特征和错切分。效果卡住时，优先回头查数据。",
      rel: ["cv", "gbdt", "reg"]
    },
    {
      id: "deploy", col: 5, row: 6, stage: "eval", w: [11, 12],
      title: "上线与漂移", en: "Serving & Drift",
      desc: "保存模型、封装成 API、监控输入分布与线上指标；数据一变，模型会悄悄失效。",
      when: "模型要给别人用、要持续跑时；上线前就想好怎么发现它变差。",
      trap: "只看离线指标就上线，是最常见的翻车方式；上线后没人监控，等于没上线。",
      rel: ["leakage", "anomaly", "cv"]
    }
  ];

  const edges = [
    ["ml", "data"], ["ml", "label"],
    ["split", "overfit"], ["overfit", "biasvar"],
    ["data", "missing"], ["data", "outlier"], ["data", "scale"],
    ["data", "encode"], ["data", "text"],
    ["encode", "feng"], ["text", "feng"],
    ["feng", "fselect"], ["feng", "linreg"], ["feng", "tree"],
    ["text", "logreg"], ["fselect", "rf"],
    ["linreg", "logreg"],
    ["tree", "rf"], ["rf", "gbdt"],
    ["knn", "kmeans"],
    ["kmeans", "hier"], ["kmeans", "pca"], ["pca", "tsne"],
    ["nn", "cnn"], ["nn", "rnn"], ["cnn", "transfer"], ["embed", "rnn"],
    ["cm", "prf"], ["prf", "rocauc"], ["cv", "tune"], ["reg", "tune"]
  ];

  /* 12 周：内容与代码文件一一对应 */
  const weeks = [
    {
      n: 1, phase: 0, title: "机器学习是什么", en: "What is ML",
      goal: "把「写规则」和「从数据学规律」分开，理解为什么必须留出验证集与测试集。",
      concepts: ["监督 vs 无监督", "特征与标签", "训练/验证/测试", "过拟合直觉"],
      project: {
        title: "人肉预测一张表",
        detail: "拿 20 行「面积 → 房价」数据，先手写 if-else 规则预测，再用最近邻预测；故意把 3 个噪声点背下来，观察新数据上的误差。",
        output: "一张手绘概念地图 + 一份「规则 vs 学习」对比记录",
        file: "week01_what_is_ml.py"
      },
      check: [
        "能用「背题家 vs 学霸」向外行解释过拟合吗？",
        "能说清为什么不能用测试集调参吗？",
        "能不看资料画出 ML 的概念主干吗？"
      ],
      hours: "6–8h", math: null
    },
    {
      n: 2, phase: 0, title: "数据处理基本功", en: "Data Preparation",
      goal: "独立完成一份真实数据的清洗，并说清每个处理决定背后的理由。",
      concepts: ["缺失值", "异常值", "标准化", "类别编码", "数据泄漏"],
      project: {
        title: "数据清洗报告",
        detail: "用一份带缺失、带异常、带类别列的数据集，走完「体检 → 清洗 → 编码 → 缩放 → 切分」全流程，输出 before/after 对比。",
        output: "清洗脚本 + 一页数据报告（每步做了什么、为什么）",
        file: "week02_data_prep.py"
      },
      check: [
        "缺失值有哪几种类型，分别该怎么处理？",
        "为什么标准化只能在训练集上 fit？",
        "one-hot 编码在什么情况下会让特征爆炸？"
      ],
      hours: "8–10h", math: null, badge: "占比最大的一周"
    },
    {
      n: 3, phase: 1, title: "线性回归", en: "Linear Regression",
      goal: "亲手推一次梯度下降，理解损失函数、学习率与收敛。",
      concepts: ["损失函数", "梯度下降", "学习率", "R² / RMSE"],
      project: {
        title: "房价预测",
        detail: "先用 numpy 从零实现梯度下降拟合直线，再换 sklearn 一行对比；画出 loss 随迭代下降的曲线，试三个学习率。",
        output: "loss 曲线 + 系数解释（每个特征涨 1 单位，价格变多少）",
        file: "week03_linear_regression.py"
      },
      check: [
        "学习率太大会怎样、太小会怎样？",
        "R² 等于 0 意味着模型什么也没学到吗？",
        "线性回归的系数能直接解释成因果吗？"
      ],
      hours: "8–10h", math: "导数与偏导的几何意义（2h）"
    },
    {
      n: 4, phase: 1, title: "逻辑回归与评估指标", en: "Classification & Metrics",
      goal: "从准确率的陷阱里走出来，能按业务代价选择精确率或召回率。",
      concepts: ["sigmoid", "混淆矩阵", "精确率/召回率/F1", "ROC-AUC", "阈值"],
      project: {
        title: "二分类器 + 指标取舍分析",
        detail: "用乳腺癌数据集训练逻辑回归，扫一遍阈值，画出 P/R/F1 随阈值变化曲线，并写清「如果这是体检筛查，阈值该定在哪」。",
        output: "阈值-指标曲线 + 一页取舍分析",
        file: "week04_logistic_metrics.py"
      },
      check: [
        "99% 准确率的模型为什么可能毫无用处？",
        "漏诊和误诊，分别对应哪个指标？",
        "AUC 高就一定代表阈值选得好吗？"
      ],
      hours: "8–10h", math: "条件概率与贝叶斯直觉（2h）"
    },
    {
      n: 5, phase: 1, title: "决策树与集成", en: "Trees & Ensembles",
      goal: "理解为什么随机森林和梯度提升是表格数据之王，并能做同数据多模型对比。",
      concepts: ["决策树", "随机森林", "梯度提升", "特征重要性"],
      project: {
        title: "三模型同台对比",
        detail: "同一份数据跑决策树、随机森林、梯度提升，固定切分与评估方式，记录指标、耗时、可解释性三列。",
        output: "对比表 + 一段「为什么集成更强」的解释",
        file: "week05_trees_ensemble.py"
      },
      check: [
        "单棵树为什么容易过拟合，集成怎么缓解？",
        "随机森林的「随机」体现在哪两处？",
        "特征重要性高就代表这个特征有因果作用吗？"
      ],
      hours: "8–10h", math: null, badge: "表格数据主力"
    },
    {
      n: 6, phase: 1, title: "特征工程专周", en: "Feature Engineering",
      goal: "把上周模型再提升一档，并说清每一分提升来自哪一步。",
      concepts: ["特征构造", "特征选择", "交叉验证", "正则化", "网格搜索"],
      project: {
        title: "提分归因实验",
        detail: "在 week05 基础上，依次加入：新特征、特征选择、正则、调参。每加一步记一次 CV 分数，做消融对比。",
        output: "提分归因表（每一步 +多少分）+ 最终 pipeline",
        file: "week06_feature_engineering.py"
      },
      check: [
        "交叉验证为什么比单次切分更可信？",
        "L1 和 L2 正则分别会把系数变成什么样？",
        "调参前必须先固定什么？"
      ],
      hours: "10–12h", math: "向量范数直觉（1h）"
    },
    {
      n: 7, phase: 2, title: "聚类与降维", en: "Clustering & Dimensionality",
      goal: "在没有标签的情况下做探索，并给每个簇写出可落地的业务解释。",
      concepts: ["K-Means", "层次聚类", "PCA", "t-SNE", "轮廓系数"],
      project: {
        title: "客户分群 + 运营画像",
        detail: "用 RFM 数据标准化后聚类，肘部法/轮廓系数选 K，PCA 画到二维；给每个簇起名字、写一句运营建议。",
        output: "分群图 + 每群画像卡（特征、占比、建议动作）",
        file: "week07_clustering_pca.py"
      },
      check: [
        "K-Means 为什么必须先标准化？",
        "轮廓系数高就代表分群有业务意义吗？",
        "PCA 的主成分为什么不好解释？"
      ],
      hours: "8–10h", math: "特征向量的几何意义（2h）"
    },
    {
      n: 8, phase: 2, title: "自然语言入门", en: "NLP Basics",
      goal: "建立「文本 → 数字」的演进直觉，并跑通一个情感分类基线。",
      concepts: ["分词", "词袋", "TF-IDF", "词向量", "文本分类"],
      project: {
        title: "评论情感分类",
        detail: "用 TF-IDF + 逻辑回归做基线，看混淆矩阵与最容易错的句子；再对比加入 bigram 的效果。",
        output: "分类报告 + Top 正负关键词 + 错例分析",
        file: "week08_nlp_sentiment.py"
      },
      check: [
        "TF-IDF 里的 IDF 解决什么问题？",
        "为什么文本任务里线性模型经常很强？",
        "词向量和 one-hot 的本质区别是什么？"
      ],
      hours: "8–10h", math: null
    },
    {
      n: 9, phase: 2, title: "时间序列入门", en: "Time Series",
      goal: "理解「不能看见未来」，并会用滞后特征把时序问题转成回归问题。",
      concepts: ["趋势/季节性", "滞后特征", "滚动统计", "时间切分", "baseline"],
      project: {
        title: "销量预测",
        detail: "合成或找一份日销量数据，先做移动平均 baseline，再加滞后特征 + 梯度提升；严格按时间切分，对比 MAE。",
        output: "预测曲线 + 与 baseline 的误差对比",
        file: "week09_time_series.py"
      },
      check: [
        "为什么时序数据不能随机切分？",
        "滞后特征最多能用到第几期，为什么？",
        "移动平均 baseline 有什么用？"
      ],
      hours: "8–10h", math: null
    },
    {
      n: 10, phase: 2, title: "综合实战", en: "End-to-End Project",
      goal: "脱离教程，从自己的问题出发走完一遍完整流程。",
      concepts: ["问题定义", "数据切分", "建模", "评估", "复盘"],
      project: {
        title: "自选真实问题",
        detail: "选一个你工作/生活中真实的问题（哪怕很小），从定义标签开始，到离线评估结束，写成可复现的 notebook。",
        output: "端到端 notebook + 一页结论（能不能用、还差什么）",
        file: "week10_end_to_end.py"
      },
      check: [
        "你的标签在预测时点真的拿得到吗？",
        "你的评估方式能反映业务代价吗？",
        "如果上线，最可能怎么坏？"
      ],
      hours: "12–15h", math: null, badge: "里程碑"
    },
    {
      n: 11, phase: 3, title: "模型上线常识", en: "Serving & Monitoring",
      goal: "把模型从 notebook 里救出来：能保存、能调用、能发现它变差。",
      concepts: ["模型持久化", "API 封装", "批量预测", "数据漂移", "监控"],
      project: {
        title: "模型服务 + 漂移体检",
        detail: "用 joblib 保存模型，写一个预测函数与最小 API；再构造一份分布偏移的数据，观察指标怎么掉。",
        output: "可加载的模型文件 + 预测脚本 + 漂移检查报告",
        file: "week11_serving_drift.py"
      },
      check: [
        "模型文件里应该存哪些东西才能复现预测？",
        "输入的分布变了，模型为什么会失效？",
        "上线后你会监控哪三个数？"
      ],
      hours: "6–8h", math: null
    },
    {
      n: 12, phase: 3, title: "复盘与路线选择", en: "Review & Next Step",
      goal: "把 12 周产出整理成作品集，并选定下一阶段方向。",
      concepts: ["作品集", "README", "方向选择", "学习计划"],
      project: {
        title: "作品集 README",
        detail: "从 12 周里挑 2 个项目，写清问题、数据、方法、结果、反思；用脚本从指标文件自动生成 README。",
        output: "一份可展示的作品集 README + 下一阶段路线图",
        file: "week12_portfolio.py"
      },
      check: [
        "能用 3 分钟讲清你最好的项目吗？",
        "你的项目里哪一步最可能被别人质疑？",
        "下一阶段你选深度学习、数据分析还是 ML 工程？"
      ],
      hours: "6–8h", math: null, badge: "基础收官"
    },
    {
      n: 13, phase: 4, title: "XGBoost 与调参", en: "Gradient Boosting Tuning",
      goal: "从「能跑」到「能用」：理解提升树的偏差-方差，掌握早停与调参顺序。",
      concepts: ["XGBoost", "学习率×树数", "早停", "随机搜索", "验证集"],
      project: {
        title: "良率模型调参报告",
        detail: "以随机森林为基线，对比 XGBoost 默认与调参后的测试指标、训练时间与稳定性；用早停曲线说明树数怎么定，而不是拍脑袋。",
        output: "调参对比表 + 早停曲线 + 一页结论",
        file: "week13_gbdt_tuning.py"
      },
      check: [
        "为什么「学习率 × 树数」要一起调？",
        "早停的验证集能不能用测试集？",
        "你的调参顺序是什么，为什么先粗后细？"
      ],
      hours: "10–12h", math: null, badge: "进阶 01"
    },
    {
      n: 14, phase: 4, title: "预测性维护", en: "Predictive Maintenance",
      goal: "没有坏样本也能预警：从振动信号构造特征，用基线、z 分数与误报率说话。",
      concepts: ["振动特征", "滚动统计", "z 分数", "Isolation Forest", "告警评估"],
      project: {
        title: "主轴退化预警",
        detail: "用 60 天逐小时振动数据，构造 RMS/斜率/滚动均值，设计阈值并评估提前量与误报率；再对比 Isolation Forest 的效果。",
        output: "预警曲线 + 提前量/误报统计 + 告警规则说明",
        file: "week14_predictive_maintenance.py"
      },
      check: [
        "为什么故障预测常用无监督？",
        "基线为什么只能用「前 30 天」？",
        "提前量与误报率怎么权衡？"
      ],
      hours: "10–12h", math: "均值/标准差与 z 分数（2h）", badge: "进阶 02"
    },
    {
      n: 15, phase: 4, title: "可解释性与工艺归因", en: "Explainability & Attribution",
      goal: "把「模型觉得」翻译成「工艺能验证的假设」，并分清相关与因果。",
      concepts: ["排列重要性", "PDP", "SHAP", "共线性", "相关≠因果"],
      project: {
        title: "工艺参数归因报告",
        detail: "对良率模型做排列重要性、PDP 与单样本 SHAP，输出「哪些参数值得做 DOE」的清单，并为每个假设写出验证实验。",
        output: "归因报告 + 3 个可执行实验设计",
        file: "week15_explain.py"
      },
      check: [
        "排列重要性比不纯度重要性好在哪？",
        "SHAP 能直接指导调参吗？",
        "共线性下重要性会怎样？"
      ],
      hours: "8–10h", math: null, badge: "进阶 03"
    },
    {
      n: 16, phase: 4, title: "视觉缺陷检测入门", en: "Vision for Defects",
      goal: "理解图像分类与卷积的直觉，知道工业视觉的三大约束：光照、样本、节拍。",
      concepts: ["卷积", "池化", "迁移学习", "数据增强", "产线节拍"],
      project: {
        title: "缺陷分类基线 + 迁移学习对比",
        detail: "用 1200 张四类缺陷图（或自采小样本），先做像素/HOG + 逻辑回归基线，再说明迁移学习的改造点与预期收益；按拍摄批次切分。",
        output: "基线混淆矩阵 + 迁移学习方案 + 上线约束清单",
        file: "week16_vision_defect.py"
      },
      check: [
        "卷积核在学什么？",
        "为什么工业缺陷常用迁移学习？",
        "换灯管后指标掉了，先查什么？"
      ],
      hours: "12–15h", math: "矩阵与局部加权（2h）", badge: "进阶 04"
    },
    {
      n: 17, phase: 5, title: "多步时序预测", en: "Multi-step Forecasting",
      goal: "从「预测明天」到「预测未来一周」：递归/直接、滚动回测、预测区间。",
      concepts: ["递归 vs 直接", "滚动回测", "horizon 指标", "分位数区间", "层级汇总"],
      project: {
        title: "7 天产量与需求预测",
        detail: "用 180 天日报，分别实现递归与直接两种多步策略，按 h=1/3/7 报告 MAE；给出 q90 备料建议。",
        output: "分 horizon 回测表 + 预测区间 + 备料建议",
        file: "week17_multistep_forecast.py"
      },
      check: ["递归法的误差为什么会累积？", "为什么回测要按 horizon 分别评估？", "备料为什么用 q90 而不是均值？"],
      hours: "10–12h", math: null, badge: "专题 01"
    },
    {
      n: 18, phase: 5, title: "因果推断与实验设计", en: "Causal Inference & DOE",
      goal: "分清「一起出现」与「调了会变」：混杂、g-computation、IPW 与析因实验。",
      concepts: ["潜在结果", "混杂", "后门准则", "g-computation", "DOE"],
      project: {
        title: "模温对不良的净效应",
        detail: "在带已知真值的模拟数据上，比较朴素对比、回归调整与 IPW 三种估计；再设计一个 2×2 析因实验验证。",
        output: "三种估计对比 + 实验设计方案",
        file: "week18_causal.py"
      },
      check: ["混杂和中介，怎么区分？", "g-computation 为什么要对全体 X 平均？", "什么情况下只能做实验？"],
      hours: "12–15h", math: "期望与条件概率（3h）", badge: "专题 02"
    },
    {
      n: 19, phase: 5, title: "深度学习入门", en: "Neural Networks",
      goal: "理解神经元、嵌入与反向传播，并能判断什么时候值得上 DL。",
      concepts: ["感知机", "激活函数", "嵌入", "反向传播", "序列模型"],
      project: {
        title: "MLP vs GBDT：表格与窗口特征",
        detail: "在注塑质量数据上对比 MLP 与 HGB；加入 7 天窗口特征再比一次，分析 DL 的优势条件。",
        output: "对比表 + 训练曲线 + 「何时用 DL」判断清单",
        file: "week19_nn_tabular.py"
      },
      check: ["没有激活函数会怎样？", "嵌入解决 one-hot 的什么问题？", "表格数据为什么树模型常赢？"],
      hours: "12–15h", math: "链式法则与矩阵乘法（3h）", badge: "专题 03"
    },
    {
      n: 20, phase: 5, title: "边缘部署与 MLOps", en: "Deployment & MLOps",
      goal: "把模型变成能上线、能监控、能回滚的服务，而不是一个 notebook。",
      concepts: ["ONNX/TFLite", "量化", "延迟预算", "模型注册表", "影子/灰度/回滚"],
      project: {
        title: "产线推理包",
        detail: "训练并保存模型与 model_card，实现 predict_one 服务函数，测单件/批量延迟，写漂移监控与回滚脚本。",
        output: "可加载模型 + 服务函数 + 延迟与漂移报告",
        file: "week20_deploy.py"
      },
      check: ["训练与推理环境，差别在哪三处？", "INT8 量化的收益与代价？", "回滚需要准备什么？"],
      hours: "10–12h", math: null, badge: "专题 04"
    }
  ];

  const phases = [
    { name: "建立世界观", en: "PHASE 01", weeks: "第 1–2 周", desc: "先有地图：知道有哪些任务类型、数据长什么样、模型在什么位置。" },
    { name: "回归与分类", en: "PHASE 02", weeks: "第 3–6 周", desc: "经典机器学习的主干，也是 90% 表格问题真正会用到的东西。" },
    { name: "无监督与应用域", en: "PHASE 03", weeks: "第 7–10 周", desc: "没有标签时怎么探索，以及文本、时序这两类最常见的数据形态。" },
    { name: "收官与去向", en: "PHASE 04", weeks: "第 11–12 周", desc: "让模型能被别人用，并决定下一步往哪走。" },
    { name: "深度进阶", en: "PHASE 05", weeks: "第 13–16 周", desc: "制造业真正拉开差距的四件事：调参、设备预警、可解释归因、视觉检测。" },
    { name: "专题进阶（选学）", en: "PHASE 06", weeks: "第 17–20 周", desc: "多步预测、因果推断、深度学习、边缘部署——从「会建模」走到「能落地」。" }
  ];

  const signals = [
    { signal: "有标签，要分类", method: "逻辑回归 / 树 / 集成", node: "logreg" },
    { signal: "要预测连续数值", method: "线性回归 / 回归树", node: "linreg" },
    { signal: "类别多、关系非线性", method: "随机森林 / 梯度提升", node: "gbdt" },
    { signal: "没有标签，想分组", method: "K-Means / 层次聚类", node: "kmeans" },
    { signal: "高维，想可视化", method: "PCA / t-SNE", node: "pca" },
    { signal: "图像 / 序列数据", method: "CNN / RNN / Transformer", node: "cnn" },
    { signal: "数据尺度不一", method: "标准化 / 归一化", node: "scale" },
    { signal: "类别不平衡", method: "重采样 / 加权 / 调阈值", node: "prf" },
    { signal: "过拟合了", method: "正则 / 交叉验证 / 早停", node: "overfit" },
    { signal: "不知道模型好坏", method: "混淆矩阵 / ROC / AUC", node: "cm" },
    { signal: "特征太多", method: "特征选择 / 降维", node: "fselect" },
    { signal: "样本很少", method: "简单模型 + 强特征", node: "biasvar" }
  ];

  const mathTable = [
    { stuck: "梯度下降看不懂", learn: "导数与偏导的几何意义", time: "2 小时视频" },
    { stuck: "正则化看不懂", learn: "向量范数直觉（L1/L2）", time: "1 小时" },
    { stuck: "PCA 看不懂", learn: "特征向量的几何意义", time: "2 小时" },
    { stuck: "概率指标混乱", learn: "条件概率与贝叶斯直觉", time: "2 小时" },
    { stuck: "损失函数为什么这样设计", learn: "最大似然估计的直觉", time: "2 小时" }
  ];

  const rescues = [
    {
      q: "第 2–3 周：环境装不上，pip 报错一整天",
      a: "别修环境，先跑起来：用云端 notebook（Colab / Kaggle）或直接跑本仓库脚本。环境问题以后再说——它不该成为你放弃 ML 的理由。"
    },
    {
      q: "第 4–5 周：数学劝退，公式看不懂",
      a: "先把库跑起来看到结果，再回头理解原理。顺序反过来是合法的。你不需要先学完三门数学课，才能调用 fit()。"
    },
    {
      q: "第 6 周：效果提不动，卡在平台期",
      a: "这是正常的。去看别人对同一数据集的公开方案，抄 3 个新技巧回来试；或者先回头补特征，而不是继续调参。"
    },
    {
      q: "任意阶段：学了就忘",
      a: "给不懂技术的朋友讲一遍本周概念，讲不通的地方就是没懂的地方。讲完把这句话写进概念地图对应节点。"
    },
    {
      q: "越学越焦虑：算法太多，永远学不完",
      a: "停止收集教程。你只需要 12 周里的 6 类模型 + 1 套评估方法；剩下的用到再学。地图上没有挂任务的算法，学了也会忘。"
    }
  ];

  const laws = [
    { t: "先地图，后森林", d: "每个算法都要挂到「任务类型 × 数据形态」的坐标上。学算法与画地图的时间比，接近 6 : 4。" },
    { t: "项目驱动", d: "每个概念都绑一个能跑出结果的小项目。没有产出的学习，留不住。" },
    { t: "数学按需补", d: "不预修三门数学课。卡到哪补到哪，一次 1–2 小时，够用就停。" },
    { t: "经典优先", d: "先学透回归、分类、聚类，再碰深度学习。地基不牢的人，九成在神经网络阶段弃坑。" }
  ];

  const tracks = [
    {
      tag: "起点 A", title: "完全零基础", desc: "没写过 Python，数学也忘得差不多了。先补 2 周 Python 基础，再进入第 1 周，整体拉长到 16–20 周。",
      action: "先看第 1 周，别急着装环境", href: "path.html#week-1"
    },
    {
      tag: "起点 B", title: "会 Python，想系统学", desc: "能写脚本、用过 pandas。直接按 12 周走，重点补第 4–6 周的评估与特征工程。",
      action: "打开 12 周路径", href: "path.html"
    },
    {
      tag: "起点 C", title: "学了一半，卡住了", desc: "看过课、跑过 demo，但让自己从零做一个项目就卡住。跳过前 2 周，从第 4 周开始做项目。",
      action: "先看卡点急救", href: "path.html#rescue"
    }
  ];

  const weekNodes = {
    1: ["ml", "data", "label", "split", "overfit", "biasvar"],
    2: ["missing", "outlier", "scale", "encode", "feng", "leakage"],
    3: ["linreg", "biasvar", "split"],
    4: ["logreg", "cm", "prf", "rocauc"],
    5: ["tree", "rf", "gbdt", "fselect"],
    6: ["cv", "reg", "tune", "feng"],
    7: ["kmeans", "hier", "pca", "tsne", "anomaly", "scale"],
    8: ["text", "embed", "logreg", "cm"],
    9: ["ts", "cv", "feng"],
    10: ["feng", "gbdt", "cv", "deploy"],
    11: ["deploy", "leakage", "transfer"],
    12: ["deploy", "tune", "cv"]
  };

  return { stages, nodes, edges, weeks, phases, signals, mathTable, rescues, laws, tracks, weekNodes };
})();
