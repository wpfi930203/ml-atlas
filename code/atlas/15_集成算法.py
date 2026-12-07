"""
15. 集成算法 - 参考代码合集 (11 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 15.1 袋装法 Bagging ---
def demo_15_1():
    '''袋装法 Bagging: 平行抽样建很多个独立小模型，最后少数服从多数，专门治“模型不稳定”。'''
    # from sklearn.ensemble import BaggingClassifier
    # clf = BaggingClassifier(n_estimators=50).fit(X, y)
    print('Loaded reference snippet for: 袋装法 Bagging')


# --- 15.2 提升法 ---
def demo_15_2():
    '''提升法: 错题本战术：每轮新模型都专攻前面模型做错的题，把弱智模型串成学霸。'''
    # from sklearn.ensemble import AdaBoostClassifier
    # clf = AdaBoostClassifier(n_estimators=50).fit(X, y)
    print('Loaded reference snippet for: 提升法')


# --- 15.3 堆叠 ---
def demo_15_3():
    '''堆叠: 请几位不同领域的专家各自给出意见，再请一位“总裁判”综合大家的意见做最终决定。'''
    # from sklearn.ensemble import StackingClassifier
    # StackingClassifier(estimators=[...], final_estimator=LogisticRegression())
    print('Loaded reference snippet for: 堆叠')


# --- 15.4 投票法 ---
def demo_15_4():
    '''投票法: 最直接的民主表决：几个模型一起投票，谁票多听谁的，或者按概率加权。'''
    # from sklearn.ensemble import VotingClassifier
    # VotingClassifier(estimators=[...], voting='soft')
    print('Loaded reference snippet for: 投票法')


# --- 15.5 极端随机森林 ---
def demo_15_5():
    '''极端随机森林: 比随机森林更“放飞自我”，连切分点都随机抽，速度更快且更不容易过拟合。'''
    # from sklearn.ensemble import ExtraTreesClassifier
    # clf = ExtraTreesClassifier(n_estimators=100).fit(X, y)
    print('Loaded reference snippet for: 极端随机森林')


# --- 15.6 梯度提升 ---
def demo_15_6():
    '''梯度提升: 每走一步都朝着让总误差下降最快的方向（负梯度）加一棵小树，步步逼近完美。'''
    # from sklearn.ensemble import GradientBoostingClassifier
    # clf = GradientBoostingClassifier().fit(X, y)
    print('Loaded reference snippet for: 梯度提升')


# --- 15.7 随机森林 ---
def demo_15_7():
    '''随机森林: Bagging家族的头牌明星，开箱即用、几乎不用调参就能打出高分。'''
    # from sklearn.ensemble import RandomForestClassifier
    # clf = RandomForestClassifier(n_estimators=100).fit(X, y)
    print('Loaded reference snippet for: 随机森林')


# --- 15.8 Adaboost ---
def demo_15_8():
    '''Adaboost: 谁答错了下轮就重点盯防谁，而且学霸模型的投票权比学渣模型更大。'''
    # from sklearn.ensemble import AdaBoostClassifier
    # clf = AdaBoostClassifier(n_estimators=50).fit(X, y)
    print('Loaded reference snippet for: Adaboost')


# --- 15.9 XGBoost ---
def demo_15_9():
    '''XGBoost: 集成学习里的全能战神，兼顾精度、速度与抗过拟合。'''
    # import xgboost as xgb
    # clf = xgb.XGBClassifier().fit(X, y)
    print('Loaded reference snippet for: XGBoost')


# --- 15.10 梯度提升决策树 ---
def demo_15_10():
    '''梯度提升决策树: XGBoost和LightGBM的共同老祖宗，用一串CART树接力拟合残差。'''
    # from sklearn.ensemble import GradientBoostingClassifier
    # clf = GradientBoostingClassifier().fit(X, y)
    print('Loaded reference snippet for: 梯度提升决策树')


# --- 15.11 LightGBM ---
def demo_15_11():
    '''LightGBM: 专为海量数据设计的极速版GBDT，省内存、跑得飞快。'''
    # import lightgbm as lgb
    # clf = lgb.LGBMClassifier().fit(X, y)
    print('Loaded reference snippet for: LightGBM')

