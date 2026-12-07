"""
07. 正则化方法 - 参考代码合集 (2 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 7.1 正则化 ---
def demo_7_1():
    '''正则化: 给模型戴上“紧箍咒”，不许它把参数调得过于夸张去死记硬背噪声，强迫它学简单通用的规律。'''
    # from sklearn.linear_model import Ridge
    # model = Ridge(alpha=1.0).fit(X_train, y_train)
    print('Loaded reference snippet for: 正则化')


# --- 7.2 弹性网络正则化 ---
def demo_7_2():
    '''弹性网络正则化: L1和L2的混血儿：既能把没用的特征权重砍成0，又能在高度相关的特征间和平共处。'''
    # from sklearn.linear_model import ElasticNet
    # model = ElasticNet(alpha=0.1, l1_ratio=0.5).fit(X_train, y_train)
    print('Loaded reference snippet for: 弹性网络正则化')

