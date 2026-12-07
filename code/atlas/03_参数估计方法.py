"""
03. 参数估计方法 - 参考代码合集 (5 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 3.1 最大似然估计 ---
def demo_3_1():
    '''最大似然估计: “存在即合理”的数学版：哪种参数设置最有可能生出眼前这批数据，我们就选哪个参数。'''
    # from scipy.stats import norm
    # mu_hat, std_hat = norm.fit(data)
    print('Loaded reference snippet for: 最大似然估计')


# --- 3.2 贝叶斯估计 ---
def demo_3_2():
    '''贝叶斯估计: 先带着经验（先验）去猜，看到新证据（数据）后再修正看法，得到更靠谱的更新判断（后验）。'''
    # Beta-Binomial 共轭更新示例
    # alpha_post = alpha_prior + successes
    # beta_post = beta_prior + failures
    print('Loaded reference snippet for: 贝叶斯估计')


# --- 3.3 最小二乘估计 ---
def demo_3_3():
    '''最小二乘估计: 画一条线去拟合散点，让所有点到线的竖直距离平方加起来最小，误差最均衡。'''
    # import numpy as np
    # beta = np.linalg.lstsq(X, y, rcond=None)[0]
    print('Loaded reference snippet for: 最小二乘估计')


# --- 3.4 最小化均方误差 ---
def demo_3_4():
    '''最小化均方误差: 让猜测值与真实值之间“平均平方误差”降到最低的策略，兼顾了偏差和波动。'''
    # mse = np.mean((y_true - y_pred) ** 2)
    print('Loaded reference snippet for: 最小化均方误差')


# --- 3.5 EM 算法 ---
def demo_3_5():
    '''EM 算法: 鸡生蛋、蛋生鸡时的迭代解法：先猜一下隐藏分类（E步），再据此算参数（M步），来回几轮就收敛了。'''
    # from sklearn.mixture import GaussianMixture
    # gmm = GaussianMixture(n_components=2).fit(X)
    print('Loaded reference snippet for: EM 算法')

