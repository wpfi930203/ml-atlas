"""
13. 回归算法 - 参考代码合集 (15 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 13.1 线性回归 ---
def demo_13_1():
    '''线性回归: 在散点图里画一条最贴合大家趋势的直线，最经典、最好解释的预测模型。'''
    # from sklearn.linear_model import LinearRegression
    # model = LinearRegression().fit(X, y)
    print('Loaded reference snippet for: 线性回归')


# --- 13.2 Ridge 回归 ---
def demo_13_2():
    '''Ridge 回归: 给线性回归加了L2紧箍咒，把过大的权重按比例缩小，防止模型神经质般抖动。'''
    # from sklearn.linear_model import Ridge
    # model = Ridge(alpha=1.0).fit(X, y)
    print('Loaded reference snippet for: Ridge 回归')


# --- 13.3 Lasso 回归 ---
def demo_13_3():
    '''Lasso 回归: 比岭回归更狠，直接把不重要特征的权重砍成0，顺手帮你把没用的列删了。'''
    # from sklearn.linear_model import Lasso
    # model = Lasso(alpha=0.1).fit(X, y)
    print('Loaded reference snippet for: Lasso 回归')


# --- 13.4 弹性网络回归 ---
def demo_13_4():
    '''弹性网络回归: Ridge和Lasso的结合体，既能剔除废特征，又不会在相关特征里乱砍。'''
    # from sklearn.linear_model import ElasticNet
    # model = ElasticNet(alpha=0.1, l1_ratio=0.5).fit(X, y)
    print('Loaded reference snippet for: 弹性网络回归')


# --- 13.5 多项式回归 ---
def demo_13_5():
    '''多项式回归: 直线拟合不了弯路？那就加上平方、立方项，把直线掰弯成曲线去贴合数据。'''
    # from sklearn.pipeline import make_pipeline
    # from sklearn.preprocessing import PolynomialFeatures
    # model = make_pipeline(PolynomialFeatures(3), LinearRegression()).fit(X, y)
    print('Loaded reference snippet for: 多项式回归')


# --- 13.6 支持向量回归 ---
def demo_13_6():
    '''支持向量回归: 画一条宽为2ε的“马路”，落在马路里面的点都不算错，只关心跑出马路外面的点。'''
    # from sklearn.svm import SVR
    # model = SVR(kernel='rbf', C=1.0, epsilon=0.1).fit(X, y)
    print('Loaded reference snippet for: 支持向量回归')


# --- 13.7 决策树回归 ---
def demo_13_7():
    '''决策树回归: 通过一连串“如果…就…”的提问把数据切块，最后落进哪个格子就取格子里的平均值。'''
    # from sklearn.tree import DecisionTreeRegressor
    # model = DecisionTreeRegressor(max_depth=5).fit(X, y)
    print('Loaded reference snippet for: 决策树回归')


# --- 13.8 随机森林回归 ---
def demo_13_8():
    '''随机森林回归: 找一百棵各有侧重的决策树一起猜价格，最后取大家的平均数，稳得一批。'''
    # from sklearn.ensemble import RandomForestRegressor
    # model = RandomForestRegressor(n_estimators=100).fit(X, y)
    print('Loaded reference snippet for: 随机森林回归')


# --- 13.9 梯度提升回归 ---
def demo_13_9():
    '''梯度提升回归: 接力纠错：第一棵树先猜个大概，第二棵树专门弥补第一棵猜错的差值，越补越准。'''
    # from sklearn.ensemble import GradientBoostingRegressor
    # model = GradientBoostingRegressor(n_estimators=100).fit(X, y)
    print('Loaded reference snippet for: 梯度提升回归')


# --- 13.10 贝叶斯回归 ---
def demo_13_10():
    '''贝叶斯回归: 不仅给你一个预测数字，还顺带告诉你“我对这个预测有多大把握（置信区间）”。'''
    # from sklearn.linear_model import BayesianRidge
    # model = BayesianRidge().fit(X, y)
    print('Loaded reference snippet for: 贝叶斯回归')


# --- 13.11 K 近邻回归 ---
def demo_13_11():
    '''K 近邻回归: 看看你身边最像的K个邻居房子卖多少钱，取个平均就当你的房价。'''
    # from sklearn.neighbors import KNeighborsRegressor
    # model = KNeighborsRegressor(n_neighbors=5).fit(X, y)
    print('Loaded reference snippet for: K 近邻回归')


# --- 13.12 高斯过程 ---
def demo_13_12():
    '''高斯过程: 不用预设公式形状，直接用核函数衡量点与点的相似度，能给出极其丝滑的曲线和精准的误差带。'''
    # from sklearn.gaussian_process import GaussianProcessRegressor
    # model = GaussianProcessRegressor().fit(X, y)
    print('Loaded reference snippet for: 高斯过程')


# --- 13.13 广义线性模型 ---
def demo_13_13():
    '''广义线性模型: 线性回归的大家族总称：换个连接函数，就能用来预测计数（泊松）、概率（逻辑）等各种类型的数据。'''
    # import statsmodels.api as sm
    # model = sm.GLM(y, X, family=sm.families.Poisson()).fit()
    print('Loaded reference snippet for: 广义线性模型')


# --- 13.14 多项式核回归 ---
def demo_13_14():
    '''多项式核回归: 用多项式核技巧把数据隐式升维再做岭回归，不用手动造一堆高阶特征列。'''
    # from sklearn.kernel_ridge import KernelRidge
    # model = KernelRidge(alpha=1.0, kernel='poly', degree=3).fit(X, y)
    print('Loaded reference snippet for: 多项式核回归')


# --- 13.15 局部加权回归 ---
def demo_13_15():
    '''局部加权回归: 因地制宜：预测哪个点，就只重点听它附近邻居的意见画局部小直线，拼起来就是一条平滑曲线。'''
    # import statsmodels.api as sm
    # smoothed = sm.nonparametric.lowess(y, x, frac=0.3)
    print('Loaded reference snippet for: 局部加权回归')

