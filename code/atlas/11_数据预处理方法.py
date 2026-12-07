"""
11. 数据预处理方法 - 参考代码合集 (12 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 11.1 数据标准化 ---
def demo_11_1():
    '''数据标准化: 把所有特征拉回同一个标准尺度，防止大数值特征欺负小数值特征。'''
    # StandardScaler().fit_transform(X)
    print('Loaded reference snippet for: 数据标准化')


# --- 11.2 数据归一化 ---
def demo_11_2():
    '''数据归一化: 统一缩放到0到1之间或统一长度，方便距离计算。'''
    # MinMaxScaler().fit_transform(X)
    print('Loaded reference snippet for: 数据归一化')


# --- 11.3 类别编码 ---
def demo_11_3():
    '''类别编码: 计算机只认数字，把“红/绿/蓝”翻译成0和1组成的数字卡片。'''
    # from sklearn.preprocessing import OneHotEncoder
    # X_enc = OneHotEncoder(sparse_output=False).fit_transform(X_cat)
    print('Loaded reference snippet for: 类别编码')


# --- 11.4 特征选择 ---
def demo_11_4():
    '''特征选择: 去粗取精：把没用的噪音列扔掉，只留真正决定结果的干货特征。'''
    # from sklearn.feature_selection import SelectKBest, f_classif
    # X_new = SelectKBest(f_classif, k=5).fit_transform(X, y)
    print('Loaded reference snippet for: 特征选择')


# --- 11.5 特征缩放 ---
def demo_11_5():
    '''特征缩放: 给不同单位的列统一换算比例尺，让基于距离和梯度的算法跑得又快又稳。'''
    # from sklearn.preprocessing import RobustScaler
    # X_s = RobustScaler().fit_transform(X)
    print('Loaded reference snippet for: 特征缩放')


# --- 11.6 特征构造 ---
def demo_11_6():
    '''特征构造: 用现有原材料加工出更有营养的“新菜”，比如用身高和体重造出BMI。'''
    # from sklearn.preprocessing import PolynomialFeatures
    # X_poly = PolynomialFeatures(degree=2).fit_transform(X)
    print('Loaded reference snippet for: 特征构造')


# --- 11.7 降维 ---
def demo_11_7():
    '''降维: 把厚厚一本几百页的书浓缩成几页精华笔记，保留核心意思。'''
    # from sklearn.decomposition import PCA
    # X_pca = PCA(n_components=2).fit_transform(X)
    print('Loaded reference snippet for: 降维')


# --- 11.8 数据增强 ---
def demo_11_8():
    '''数据增强: 题库不够做？把原图旋转、翻转、调亮一点当新题练，让模型见多识广。'''
    # 图像示例: torchvision.transforms.RandomHorizontalFlip()
    print('Loaded reference snippet for: 数据增强')


# --- 11.9 数据平衡 ---
def demo_11_9():
    '''数据平衡: 如果好人990个、坏人10个，就给坏人样本“复印”几份或加权，免得模型忽略少数派。'''
    # from sklearn.utils.class_weight import compute_class_weight
    # 或使用 imblearn.over_sampling.SMOTE
    print('Loaded reference snippet for: 数据平衡')


# --- 11.10 数据编码 ---
def demo_11_10():
    '''数据编码: 把文字、日期、类别等人类语言统一翻译成机器学习能算的数学向量。'''
    # from sklearn.feature_extraction.text import TfidfVectorizer
    # X_tfidf = TfidfVectorizer().fit_transform(texts)
    print('Loaded reference snippet for: 数据编码')


# --- 11.11 数据拆分 ---
def demo_11_11():
    '''数据拆分: 把数据分成“平时练习题”、“模拟考试题”和“最终高考题”，严防偷看答案。'''
    # from sklearn.model_selection import train_test_split
    # X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y)
    print('Loaded reference snippet for: 数据拆分')


# --- 11.12 数据转换 ---
def demo_11_12():
    '''数据转换: 给数据做整形手术（如取对数、分箱），让它更符合模型的胃口。'''
    # from sklearn.preprocessing import PowerTransformer
    # X_pt = PowerTransformer().fit_transform(X)
    print('Loaded reference snippet for: 数据转换')

