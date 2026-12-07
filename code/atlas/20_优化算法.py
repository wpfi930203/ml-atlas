"""
20. 优化算法 - 参考代码合集 (13 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 20.1 梯度下降法 ---
def demo_20_1():
    '''梯度下降法: 蒙着眼睛下山：用脚探探哪边最陡，就朝下坡最陡的方向迈一步。'''
    # theta = theta - lr * grad(theta)
    print('Loaded reference snippet for: 梯度下降法')


# --- 20.2 批量梯度下降法 ---
def demo_20_2():
    '''批量梯度下降法: 把所有数据全算一遍再迈出稳健的一步，方向最准但数据多时太慢。'''
    # grad = np.mean([g(x_i, y_i) for x_i, y_i in data], axis=0)
    # theta -= lr * grad
    print('Loaded reference snippet for: 批量梯度下降法')


# --- 20.3 随机梯度下降 ---
def demo_20_3():
    '''随机梯度下降: 随便看一条数据就赶紧迈一步，虽然走得歪歪扭扭，但跑得飞快还能抖出浅坑。'''
    # optimizer = torch.optim.SGD(model.parameters(), lr=0.01)
    print('Loaded reference snippet for: 随机梯度下降')


# --- 20.4 动量法 ---
def demo_20_4():
    '''动量法: 像滚下山的铁球，自带惯性冲劲：方向一致时越滚越快，左右乱晃时互相抵消。'''
    # optimizer = torch.optim.SGD(model.parameters(), lr=0.01, momentum=0.9)
    print('Loaded reference snippet for: 动量法')


# --- 20.5 AdaGrad ---
def demo_20_5():
    '''AdaGrad: 给常出现的特征降速，给稀罕特征加速，但走久了步子会越缩越小直到走不动。'''
    # optimizer = torch.optim.Adagrad(model.parameters(), lr=0.01)
    print('Loaded reference snippet for: AdaGrad')


# --- 20.6 RMSProp ---
def demo_20_6():
    '''RMSProp: 改良版AdaGrad：只记最近一段路的坡度，不会因为历史包袱太重而停步不前。'''
    # optimizer = torch.optim.RMSprop(model.parameters(), lr=0.01)
    print('Loaded reference snippet for: RMSProp')


# --- 20.7 Adam ---
def demo_20_7():
    '''Adam: 把动量惯性和自适应步长合二为一的全能选手，深度学习调参的默认“万金油”。'''
    # optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)
    print('Loaded reference snippet for: Adam')


# --- 20.8 牛顿法 ---
def demo_20_8():
    '''牛顿法: 不仅看坡度，还看山谷弯曲程度，一步跨向谷底；但维度高时算海森矩阵太费劲。'''
    # theta = theta - np.linalg.solve(hessian(theta), grad(theta))
    print('Loaded reference snippet for: 牛顿法')


# --- 20.9 共轭梯度法 ---
def demo_20_9():
    '''共轭梯度法: 聪明地挑互不干扰的“共轭方向”下山，每步都不会破坏前一步的成果。'''
    # from scipy.optimize import minimize
    # res = minimize(func, x0, method='CG')
    print('Loaded reference snippet for: 共轭梯度法')


# --- 20.10 BFGS ---
def demo_20_10():
    '''BFGS: 用低成本近似出牛顿法的弯曲信息，中小规模连续优化的顶级神器。'''
    # from scipy.optimize import minimize
    # res = minimize(func, x0, method='BFGS')
    print('Loaded reference snippet for: BFGS')


# --- 20.11 超参数优化 ---
def demo_20_11():
    '''超参数优化: 训练模型是调内部螺丝，超参数优化是决定造多大尺寸的引擎、加几号汽油。'''
    # from sklearn.model_selection import RandomizedSearchCV
    # search = RandomizedSearchCV(model, param_dist, n_iter=20).fit(X, y)
    print('Loaded reference snippet for: 超参数优化')


# --- 20.12 贝叶斯优化 ---
def demo_20_12():
    '''贝叶斯优化: 最聪明的调参方式：根据前面试过的结果猜哪里最可能藏着高分，专挑有潜力的组合试。'''
    # 使用 optuna.create_study().optimize(objective, n_trials=30)
    print('Loaded reference snippet for: 贝叶斯优化')


# --- 20.13 网格搜索 ---
def demo_20_13():
    '''网格搜索: 地毯式暴力排查：把所有候选参数两两组合全试一遍，简单粗暴但参数多时太耗时。'''
    # from sklearn.model_selection import GridSearchCV
    # grid = GridSearchCV(model, param_grid, cv=5).fit(X, y)
    print('Loaded reference snippet for: 网格搜索')

