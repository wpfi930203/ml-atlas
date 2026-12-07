"""
04. 归一化方法 - 参考代码合集 (10 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 4.1 最小-最大缩放 ---
def demo_4_1():
    '''最小-最大缩放: 把所有数按比例压缩到0到1的尺子上，最小值变0，最大值变1。'''
    # from sklearn.preprocessing import MinMaxScaler
    # X_scaled = MinMaxScaler().fit_transform(X)
    print('Loaded reference snippet for: 最小-最大缩放')


# --- 4.2 数据标准化 ---
def demo_4_2():
    '''数据标准化: 把不同单位的数据（如身高和体重）都拉到同一个“均值为0、波动为1”的起跑线上。'''
    # from sklearn.preprocessing import StandardScaler
    # X_std = StandardScaler().fit_transform(X)
    print('Loaded reference snippet for: 数据标准化')


# --- 4.3 最大绝对值缩放 ---
def demo_4_3():
    '''最大绝对值缩放: 所有数除以绝对值最大的那个数，既压缩了范围，又保持0还是0，特别适合稀疏数据。'''
    # from sklearn.preprocessing import MaxAbsScaler
    # X_scaled = MaxAbsScaler().fit_transform(X)
    print('Loaded reference snippet for: 最大绝对值缩放')


# --- 4.4 数据归一化 ---
def demo_4_4():
    '''数据归一化: 把每个样本向量缩放成长度为1的箭头，只关心方向，不关心原本的大小。'''
    # from sklearn.preprocessing import Normalizer
    # X_norm = Normalizer(norm='l2').fit_transform(X)
    print('Loaded reference snippet for: 数据归一化')


# --- 4.5 Z-score 标准化 ---
def demo_4_5():
    '''Z-score 标准化: 用标准差当尺子重新刻度数据，让不同量纲的特征可以直接公平比较。'''
    # z = (X - X.mean(axis=0)) / X.std(axis=0)
    print('Loaded reference snippet for: Z-score 标准化')


# --- 4.6 分位数缩放 ---
def demo_4_6():
    '''分位数缩放: 按排名百分比重新分配数值，不管原来贫富差距多大，排第50%的就给中位数位置。'''
    # from sklearn.preprocessing import QuantileTransformer
    # X_q = QuantileTransformer(output_distribution='normal').fit_transform(X)
    print('Loaded reference snippet for: 分位数缩放')


# --- 4.7 二值化 ---
def demo_4_7():
    '''二值化: 一刀切：超过及格线记1，没超过记0，把复杂数值简化成“有/无”开关。'''
    # from sklearn.preprocessing import Binarizer
    # X_bin = Binarizer(threshold=0.0).fit_transform(X)
    print('Loaded reference snippet for: 二值化')


# --- 4.8 对数变换 ---
def demo_4_8():
    '''对数变换: 把动辄成千上万的暴富数据“拍扁”，让10、100、1000变成1、2、3，分布更对称。'''
    # import numpy as np
    # X_log = np.log1p(np.maximum(X, 0))
    print('Loaded reference snippet for: 对数变换')


# --- 4.9 平方根变换 ---
def demo_4_9():
    '''平方根变换: 给数据开根号，温和地压一压大数值，同时能直接处理0值。'''
    # import numpy as np
    # X_sqrt = np.sqrt(np.maximum(X, 0))
    print('Loaded reference snippet for: 平方根变换')


# --- 4.10 Box-Cox 变换 ---
def demo_4_10():
    '''Box-Cox 变换: 自动帮你挑一个最佳幂次方，把歪歪扭扭的正数数据揉成最接近正态分布的钟形。'''
    # from scipy.stats import boxcox
    # X_bc, best_lambda = boxcox(x_positive)
    print('Loaded reference snippet for: Box-Cox 变换')

