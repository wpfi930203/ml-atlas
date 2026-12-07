"""
06. 信息论 - 参考代码合集 (4 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 6.1 相对熵 ---
def demo_6_1():
    '''相对熵: 用“猜测分布”去冒充“真实分布”时多付出的代价，两者一模一样时代价为0。'''
    # import numpy as np
    # kl = np.sum(P * np.log((P + 1e-12) / (Q + 1e-12)))
    print('Loaded reference snippet for: 相对熵')


# --- 6.2 互信息 ---
def demo_6_2():
    '''互信息: 两个变量之间的“默契度”：知道X之后，对猜中Y能帮上多大忙？完全无关则为0。'''
    # from sklearn.metrics import mutual_info_score
    # mi = mutual_info_score(x_disc, y_disc)
    print('Loaded reference snippet for: 互信息')


# --- 6.3 交叉熵 ---
def demo_6_3():
    '''交叉熵: 衡量模型预测的概率分布和真实标签之间有多“不对付”，越小说明预测越准。'''
    # ce = -np.sum(P * np.log(Q + 1e-12))
    print('Loaded reference snippet for: 交叉熵')


# --- 6.4 信息增益 ---
def demo_6_4():
    '''信息增益: 问了一个好问题（按特征划分）后，原本一团乱麻的数据变得有多清晰？变清晰越多，增益越大。'''
    # IG = entropy(y) - sum((len(sub)/len(y))*entropy(sub) for sub in splits)
    print('Loaded reference snippet for: 信息增益')

