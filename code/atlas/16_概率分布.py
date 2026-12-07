"""
16. 概率分布 - 参考代码合集 (13 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 16.1 正态分布 ---
def demo_16_1():
    '''正态分布: 自然界最常见的“钟形曲线”，两头少、中间多，身高和考试成绩大多长这样。'''
    # from scipy.stats import norm
    # y = norm.pdf(x, loc=0, scale=1)
    print('Loaded reference snippet for: 正态分布')


# --- 16.2 均匀分布 ---
def demo_16_2():
    '''均匀分布: 绝对公平的分布，区间里每个点被抽中的机会完全一样，像转均匀的幸运转盘。'''
    # from scipy.stats import uniform
    # y = uniform.pdf(x, loc=0, scale=1)
    print('Loaded reference snippet for: 均匀分布')


# --- 16.3 二项分布 ---
def demo_16_3():
    '''二项分布: 连续抛n次硬币，正好出现k次正面的概率分布。'''
    # from scipy.stats import binom
    # y = binom.pmf(k, n=10, p=0.5)
    print('Loaded reference snippet for: 二项分布')


# --- 16.4 泊松分布 ---
def demo_16_4():
    '''泊松分布: 用来数“一段时间内随机冒出来几次”，比如每小时客服接到几通电话。'''
    # from scipy.stats import poisson
    # y = poisson.pmf(k, mu=3)
    print('Loaded reference snippet for: 泊松分布')


# --- 16.5 指数分布 ---
def demo_16_5():
    '''指数分布: 描述“还要等多久下一班车/下一个电话才来”，特点是已经等了多久不影响还要等多久。'''
    # from scipy.stats import expon
    # y = expon.pdf(x, scale=1.0)
    print('Loaded reference snippet for: 指数分布')


# --- 16.6 几何分布 ---
def demo_16_6():
    '''几何分布: 一直抽卡直到终于抽中SSR，总共抽了多少次的概率分布。'''
    # from scipy.stats import geom
    # y = geom.pmf(k, p=0.3)
    print('Loaded reference snippet for: 几何分布')


# --- 16.7 伽马分布 ---
def demo_16_7():
    '''伽马分布: 等第1辆车来是指数分布，等齐第α辆车来就是伽马分布。'''
    # from scipy.stats import gamma
    # y = gamma.pdf(x, a=2, scale=1)
    print('Loaded reference snippet for: 伽马分布')


# --- 16.8 卡方分布 ---
def demo_16_8():
    '''卡方分布: 把k个标准正态随机数平方加起来得到的分布，常用来检验“观察和预期差得离不离谱”。'''
    # from scipy.stats import chi2
    # y = chi2.pdf(x, df=4)
    print('Loaded reference snippet for: 卡方分布')


# --- 16.9 t 分布 ---
def demo_16_9():
    '''t 分布: 长得像正态分布但“尾巴更胖”，样本量少的时候用它更保守、更靠谱。'''
    # from scipy.stats import t
    # y = t.pdf(x, df=5)
    print('Loaded reference snippet for: t 分布')


# --- 16.10 伯努利分布 ---
def demo_16_10():
    '''伯努利分布: 抛一次硬币的结果分布，非0即1，是所有二分类的起点。'''
    # from scipy.stats import bernoulli
    # y = bernoulli.pmf([0, 1], p=0.6)
    print('Loaded reference snippet for: 伯努利分布')


# --- 16.11 多项分布 ---
def demo_16_11():
    '''多项分布: 把抛硬币换成掷骰子：掷n次骰子，1到6点各出现几次的概率分布。'''
    # from scipy.stats import multinomial
    # p = multinomial.pmf([2, 3, 5], n=10, p=[0.2, 0.3, 0.5])
    print('Loaded reference snippet for: 多项分布')


# --- 16.12 Beta 分布 ---
def demo_16_12():
    '''Beta 分布: “概率的概率分布”：专门用来描述硬币正面概率p本身有多大可能是0.5还是0.7。'''
    # from scipy.stats import beta
    # y = beta.pdf(x, a=2, b=5)
    print('Loaded reference snippet for: Beta 分布')


# --- 16.13 Dirichlet 分布 ---
def demo_16_13():
    '''Dirichlet 分布: Beta分布的多维版，用来生成“一组加起来等于1的概率比例”，常用于文档主题分配。'''
    # from scipy.stats import dirichlet
    # p = dirichlet.pdf([0.2, 0.3, 0.5], alpha=[2, 2, 2])
    print('Loaded reference snippet for: Dirichlet 分布')

