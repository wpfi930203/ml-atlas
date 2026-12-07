"""
17. 统计检验方法 - 参考代码合集 (9 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 17.1 t 检验 ---
def demo_17_1():
    '''t 检验: 比较两组人的平均分差距是真的有区别，还是纯粹抽样运气不好。'''
    # from scipy.stats import ttest_ind
    # t_stat, p_val = ttest_ind(group_a, group_b)
    print('Loaded reference snippet for: t 检验')


# --- 17.2 卡方检验 ---
def demo_17_2():
    '''卡方检验: 看两个分类标签（比如性别和是否买某商品）之间是不是真有关联，还是纯属巧合。'''
    # from scipy.stats import chi2_contingency
    # chi2, p, dof, ex = chi2_contingency(table)
    print('Loaded reference snippet for: 卡方检验')


# --- 17.3 方差分析 ---
def demo_17_3():
    '''方差分析: 同时对比三个及以上班级的平均分，看看是不是至少有一个班明显不一样。'''
    # from scipy.stats import f_oneway
    # f_stat, p_val = f_oneway(g1, g2, g3)
    print('Loaded reference snippet for: 方差分析')


# --- 17.4 非参数检验 ---
def demo_17_4():
    '''非参数检验: 数据歪七扭八不正态？那就只看排名次序不看具体数值，照样能做严谨检验。'''
    # from scipy.stats import mannwhitneyu
    # u_stat, p_val = mannwhitneyu(group_a, group_b)
    print('Loaded reference snippet for: 非参数检验')


# --- 17.5 F 检验 ---
def demo_17_5():
    '''F 检验: 通过比较两个方差的比值，判断两组数据波动幅度一样不一样，或回归方程整体有没有用。'''
    # f_val = np.var(a, ddof=1) / np.var(b, ddof=1)
    print('Loaded reference snippet for: F 检验')


# --- 17.6 贝叶斯检验 ---
def demo_17_6():
    '''贝叶斯检验: 不像传统p值只给“拒绝/不拒绝”，而是直接告诉你：数据支持假设A的把握是假设B的多少倍。'''
    # BF10 = marginal_likelihood_H1 / marginal_likelihood_H0
    print('Loaded reference snippet for: 贝叶斯检验')


# --- 17.7 皮尔逊相关系数检验 ---
def demo_17_7():
    '''皮尔逊相关系数检验: 测测两个数字指标是不是“同涨同跌”，顺便算算这种同步是不是瞎猫碰上死耗子。'''
    # from scipy.stats import pearsonr
    # r, p_val = pearsonr(x, y)
    print('Loaded reference snippet for: 皮尔逊相关系数检验')


# --- 17.8 正态性检验 ---
def demo_17_8():
    '''正态性检验: 给数据做个“体检”，看看它到底符不符合正态分布，决定后面该用参数还是非参数方法。'''
    # from scipy.stats import shapiro
    # stat, p_val = shapiro(x)
    print('Loaded reference snippet for: 正态性检验')


# --- 17.9 方差齐性检验 ---
def demo_17_9():
    '''方差齐性检验: 先检查各组数据的离散波动幅度是不是差不多大，才能放心做方差分析。'''
    # from scipy.stats import levene
    # stat, p_val = levene(g1, g2, g3)
    print('Loaded reference snippet for: 方差齐性检验')

