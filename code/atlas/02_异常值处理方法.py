"""
02. 异常值处理方法 - 参考代码合集 (9 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 2.1 分箱法处理 ---
def demo_2_1():
    '''分箱法处理: 把连续数值装进几个“抽屉”里，特别离谱的超大数会被放进最边缘的抽屉，不再一家独大。'''
    # import pandas as pd
    # bins = pd.qcut(df['col'], q=5, labels=False)
    print('Loaded reference snippet for: 分箱法处理')


# --- 2.2 均值填充 ---
def demo_2_2():
    '''均值填充: 把明显写错的极端值擦掉，填上全班平均分，简单快捷但容易受原本极端值拖累。'''
    # mean_val = s[mask_normal].mean()
    # s_clean = s.where(mask_normal, mean_val)
    print('Loaded reference snippet for: 均值填充')


# --- 2.3 中位数填充 ---
def demo_2_3():
    '''中位数填充: 把异常值换成排在正中间那个人的成绩，就算班里有个亿万富翁也不会把中位数拉偏。'''
    # med_val = s.median()
    # s_clean = s.where(mask_normal, med_val)
    print('Loaded reference snippet for: 中位数填充')


# --- 2.4 剪尾法 ---
def demo_2_4():
    '''剪尾法: 给数据设个“天花板”和“地板”，超过上限的按上限算，低于下限的按下限算，保留样本量同时消除极端影响。'''
    # from scipy.stats.mstats import winsorize
    # clean = winsorize(x, limits=[0.05, 0.05])
    print('Loaded reference snippet for: 剪尾法')


# --- 2.5 标准差法 ---
def demo_2_5():
    '''标准差法: 正常数据大多扎堆在平均值左右3倍波动范围内，跑得太远的“离群索居者”就被标记为异常。'''
    # mu, sd = x.mean(), x.std()
    # outliers = x[abs(x - mu) > 3 * sd]
    print('Loaded reference snippet for: 标准差法')


# --- 2.6 Z-Score 标准化 ---
def demo_2_6():
    '''Z-Score 标准化: 把每个数换算成“距离平均线有几个标准差”，超过3步远就拉响警报。'''
    # z = (x - x.mean()) / x.std()
    # outliers = x[abs(z) > 3]
    print('Loaded reference snippet for: Z-Score 标准化')


# --- 2.7 IQR（四分位距）法 ---
def demo_2_7():
    '''IQR（四分位距）法: 只看中间50%数据的跨度，往上下各延伸1.5倍跨度作为安全线，抗干扰能力极强。'''
    # q1, q3 = np.percentile(x, [25, 75])
    # iqr = q3 - q1
    # outliers = x[(x < q1 - 1.5*iqr) | (x > q3 + 1.5*iqr)]
    print('Loaded reference snippet for: IQR（四分位距）法')


# --- 2.8 箱线图分析 ---
def demo_2_8():
    '''箱线图分析: 一张画着“盒子和触须”的图，盒子里装着主体人群，触须外面孤零零的点一眼就能看出是异常值。'''
    # import matplotlib.pyplot as plt
    # plt.boxplot(x); plt.show()
    print('Loaded reference snippet for: 箱线图分析')


# --- 2.9 聚类法 ---
def demo_2_9():
    '''聚类法: 让大家按相似度抱团，那些跟谁都玩不到一起、孤零零落在团伙外面的就是异常点。'''
    # from sklearn.cluster import DBSCAN
    # labels = DBSCAN(eps=0.5, min_samples=5).fit_predict(X)
    # outliers = X[labels == -1]
    print('Loaded reference snippet for: 聚类法')

