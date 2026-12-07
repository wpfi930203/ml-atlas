"""
14. 分类算法 - 参考代码合集 (12 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 14.1 逻辑回归 ---
def demo_14_1():
    '''逻辑回归: 名字叫回归其实是分类！把线性得分塞进S型曲线里变成0到1的概率，超过0.5就判为正类。'''
    # from sklearn.linear_model import LogisticRegression
    # clf = LogisticRegression().fit(X, y)
    print('Loaded reference snippet for: 逻辑回归')


# --- 14.2 决策树 ---
def demo_14_2():
    '''决策树: 像玩“20个问题猜人物”游戏，每次挑最能区分人群的问题来问，一路分到叶节点。'''
    # from sklearn.tree import DecisionTreeClassifier
    # clf = DecisionTreeClassifier(max_depth=5).fit(X, y)
    print('Loaded reference snippet for: 决策树')


# --- 14.3 ID3 ---
def demo_14_3():
    '''ID3: 决策树的鼻祖，每次都挑“信息增益”最大的特征来分叉，但偏爱取值多的特征。'''
    # 概念上等价于 criterion='entropy' 的离散特征决策树
    # clf = DecisionTreeClassifier(criterion='entropy').fit(X, y)
    print('Loaded reference snippet for: ID3')


# --- 14.4 C4.5 ---
def demo_14_4():
    '''C4.5: ID3的全面升级版，改用“信息增益率”更公平，还能处理连续数字和缺失数据。'''
    # 现代常用 CART (sklearn) 或开源 C4.5 实现
    print('Loaded reference snippet for: C4.5')


# --- 14.5 随机森林 ---
def demo_14_5():
    '''随机森林: 三个臭皮匠顶个诸葛亮：让几百棵树各自看一部分数据投票，抗过拟合能力超强。'''
    # from sklearn.ensemble import RandomForestClassifier
    # clf = RandomForestClassifier(n_estimators=100).fit(X, y)
    print('Loaded reference snippet for: 随机森林')


# --- 14.6 支持向量机 ---
def demo_14_6():
    '''支持向量机: 在两派人群中间划一条最宽的“楚河汉界”，只由边界上最靠近对方的几个“支持向量”决定。'''
    # from sklearn.svm import SVC
    # clf = SVC(kernel='rbf', C=1.0).fit(X, y)
    print('Loaded reference snippet for: 支持向量机')


# --- 14.7 K 近邻 ---
def demo_14_7():
    '''K 近邻: 物以类聚：看离你最近的K个邻居多数是哪派，就把你归为哪派。'''
    # from sklearn.neighbors import KNeighborsClassifier
    # clf = KNeighborsClassifier(n_neighbors=5).fit(X, y)
    print('Loaded reference snippet for: K 近邻')


# --- 14.8 朴素贝叶斯 ---
def demo_14_8():
    '''朴素贝叶斯: 假设所有特征互不干扰（很“朴素”），直接把各特征概率相乘算总概率，垃圾邮件过滤神器。'''
    # from sklearn.naive_bayes import GaussianNB
    # clf = GaussianNB().fit(X, y)
    print('Loaded reference snippet for: 朴素贝叶斯')


# --- 14.9 XGBoost ---
def demo_14_9():
    '''XGBoost: 把梯度提升做到极致的工程怪兽，二阶导数加持+防过拟合正则，打比赛的必杀技。'''
    # import xgboost as xgb
    # clf = xgb.XGBClassifier(n_estimators=100).fit(X, y)
    print('Loaded reference snippet for: XGBoost')


# --- 14.10 LightGBM ---
def demo_14_10():
    '''LightGBM: 比XGBoost更轻更快的飞毛腿，百万级大表秒级训练，内存占用极低。'''
    # import lightgbm as lgb
    # clf = lgb.LGBMClassifier(n_estimators=100).fit(X, y)
    print('Loaded reference snippet for: LightGBM')


# --- 14.11 高斯混合模型 ---
def demo_14_11():
    '''高斯混合模型: 把数据看成好几个椭圆形“云团”叠加在一起，算出每个点属于哪朵云的概率。'''
    # from sklearn.mixture import GaussianMixture
    # gmm = GaussianMixture(n_components=3).fit(X)
    print('Loaded reference snippet for: 高斯混合模型')


# --- 14.12 多层感知机分类器 ---
def demo_14_12():
    '''多层感知机分类器: 用多层神经元逐层抽象特征，专门搞定传统线性模型切不开的复杂图案。'''
    # from sklearn.neural_network import MLPClassifier
    # clf = MLPClassifier(hidden_layer_sizes=(64, 32)).fit(X, y)
    print('Loaded reference snippet for: 多层感知机分类器')

