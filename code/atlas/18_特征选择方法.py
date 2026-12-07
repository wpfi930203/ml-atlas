"""
18. 特征选择方法 - 参考代码合集 (10 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 18.1 方差阈值法 ---
def demo_18_1():
    '''方差阈值法: 如果某一列大家填的几乎全一样（没变化），那它肯定帮不上忙，直接删掉。'''
    # from sklearn.feature_selection import VarianceThreshold
    # X_sel = VarianceThreshold(threshold=0.01).fit_transform(X)
    print('Loaded reference snippet for: 方差阈值法')


# --- 18.2 单变量特征选择 ---
def demo_18_2():
    '''单变量特征选择: 让每个特征单独去和目标变量做个“一对一面试”，分数最高的几个留下来。'''
    # from sklearn.feature_selection import SelectKBest, f_classif
    # X_sel = SelectKBest(f_classif, k=5).fit_transform(X, y)
    print('Loaded reference snippet for: 单变量特征选择')


# --- 18.3 基于树模型的特征选择 ---
def demo_18_3():
    '''基于树模型的特征选择: 看看决策树们在分叉时最爱用哪几个特征，爱用的就是核心特征。'''
    # from sklearn.feature_selection import SelectFromModel
    # from sklearn.ensemble import RandomForestClassifier
    # X_sel = SelectFromModel(RandomForestClassifier().fit(X, y), prefit=True).transform(X)
    print('Loaded reference snippet for: 基于树模型的特征选择')


# --- 18.4 L1 正则化 ---
def demo_18_4():
    '''L1 正则化: 自带“剪刀”的正则化，训练完直接把没用特征的系数剪成0。'''
    # from sklearn.linear_model import LogisticRegression
    # clf = LogisticRegression(penalty='l1', solver='liblinear').fit(X, y)
    print('Loaded reference snippet for: L1 正则化')


# --- 18.5 L2 正则化 ---
def demo_18_5():
    '''L2 正则化: 把特征权重按贡献大小排好队，权重特别微小的可以考虑淘汰。'''
    # from sklearn.linear_model import Ridge
    # model = Ridge(alpha=1.0).fit(X, y)
    print('Loaded reference snippet for: L2 正则化')


# --- 18.6 嵌入法 ---
def demo_18_6():
    '''嵌入法: 边训练模型边挑特征，省时省力，挑出来的特征最合当前模型的胃口。'''
    # from sklearn.feature_selection import SelectFromModel
    # 结合 L1 或树模型使用
    print('Loaded reference snippet for: 嵌入法')


# --- 18.7 主成分分析 ---
def demo_18_7():
    '''主成分分析: 把一堆高度相关的特征拧成几股最能代表数据变化的“综合主线”。'''
    # from sklearn.decomposition import PCA
    # X_pca = PCA(n_components=0.95).fit_transform(X)
    print('Loaded reference snippet for: 主成分分析')


# --- 18.8 相关系数法 ---
def demo_18_8():
    '''相关系数法: 留下和答案关系铁的特征，同时如果两个特征几乎一模一样，只留一个免得重复啰嗦。'''
    # corr = df.corr()['target'].abs().sort_values(ascending=False)
    print('Loaded reference snippet for: 相关系数法')


# --- 18.9 信息增益 ---
def demo_18_9():
    '''信息增益: 挑那些最能帮你消除困惑、一眼看穿答案的特征。'''
    # from sklearn.feature_selection import mutual_info_classif
    # scores = mutual_info_classif(X, y)
    print('Loaded reference snippet for: 信息增益')


# --- 18.10 互信息法 ---
def demo_18_10():
    '''互信息法: 相关系数只能看直线关系，互信息连弯弯曲曲的非线性关联也能敏锐抓出来。'''
    # from sklearn.feature_selection import mutual_info_regression
    # scores = mutual_info_regression(X, y)
    print('Loaded reference snippet for: 互信息法')

