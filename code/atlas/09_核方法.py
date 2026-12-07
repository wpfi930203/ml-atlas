"""
09. 核方法 - 参考代码合集 (9 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 9.1 核函数 ---
def demo_9_1():
    '''核函数: “降维打击”的逆操作：把平面上分不开的点暗中抬升到高维空间切一刀，还不用真去算高维坐标。'''
    # from sklearn.svm import SVC
    # clf = SVC(kernel='rbf').fit(X, y)
    print('Loaded reference snippet for: 核函数')


# --- 9.2 线性核 ---
def demo_9_2():
    '''线性核: 最朴素的核，不做任何空间扭曲，直接在原空间画直面分类。'''
    # clf = SVC(kernel='linear').fit(X, y)
    print('Loaded reference snippet for: 线性核')


# --- 9.3 多项式核 ---
def demo_9_3():
    '''多项式核: 自动把特征做平方、立方和两两相乘组合，能画出弧形或波浪形边界。'''
    # clf = SVC(kernel='poly', degree=3).fit(X, y)
    print('Loaded reference snippet for: 多项式核')


# --- 9.4 高斯核 ---
def demo_9_4():
    '''高斯核: 最万能的默认核：以每个样本为中心罩上一个钟形“光环”，距离越近相似度越高。'''
    # clf = SVC(kernel='rbf', gamma='scale').fit(X, y)
    print('Loaded reference snippet for: 高斯核')


# --- 9.5 拉普拉斯核 ---
def demo_9_5():
    '''拉普拉斯核: 把高斯核里的直线距离换成“走街区”距离，边缘更锐利。'''
    # from sklearn.metrics.pairwise import laplacian_kernel
    # K = laplacian_kernel(X, Y, gamma=0.5)
    print('Loaded reference snippet for: 拉普拉斯核')


# --- 9.6 Sigmoid 核 ---
def demo_9_6():
    '''Sigmoid 核: 长得像神经网络里的S型激活函数，模拟单隐藏层神经网络的决策方式。'''
    # clf = SVC(kernel='sigmoid').fit(X, y)
    print('Loaded reference snippet for: Sigmoid 核')


# --- 9.7 ANOVA 核 ---
def demo_9_7():
    '''ANOVA 核: 把每个维度的相似度分开算再汇总组合，特别擅长处理多维复杂回归。'''
    # K(x,z) = (sum_k exp(-sigma*(x_k - z_k)**2))**d
    print('Loaded reference snippet for: ANOVA 核')


# --- 9.8 多核学习 ---
def demo_9_8():
    '''多核学习: 单靠一种核搞不定，就把线性核、高斯核等多种核按权重拼在一起“组团作战”。'''
    # K_combined = 0.5 * K_linear + 0.5 * K_rbf
    print('Loaded reference snippet for: 多核学习')


# --- 9.9 谱核 ---
def demo_9_9():
    '''谱核: 从“频率波段”的视角看数据，能精准捕捉周期性规律和图网络拓扑结构。'''
    # 基于图拉普拉斯矩阵 L 的热核 K = exp(-t * L)
    print('Loaded reference snippet for: 谱核')

