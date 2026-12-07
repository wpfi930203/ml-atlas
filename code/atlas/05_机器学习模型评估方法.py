"""
05. 机器学习模型评估方法 - 参考代码合集 (9 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 5.1 交叉验证 ---
def demo_5_1():
    '''交叉验证: 把题库分成5套卷子轮流当模拟考，防止只靠运气押中某一套题，成绩更真实。'''
    # from sklearn.model_selection import cross_val_score
    # scores = cross_val_score(model, X, y, cv=5)
    print('Loaded reference snippet for: 交叉验证')


# --- 5.2 混淆矩阵 ---
def demo_5_2():
    '''混淆矩阵: 一张“抓错人明细表”：清清楚楚列出抓对几个好人、抓错几个好人、放跑几个坏人。'''
    # from sklearn.metrics import confusion_matrix
    # cm = confusion_matrix(y_true, y_pred)
    print('Loaded reference snippet for: 混淆矩阵')


# --- 5.3 准确率 ---
def demo_5_3():
    '''准确率: 总分答对率；但如果100人里只有1个病人，全猜健康也有99%准确率，所以不能只看它。'''
    # from sklearn.metrics import accuracy_score
    # acc = accuracy_score(y_true, y_pred)
    print('Loaded reference snippet for: 准确率')


# --- 5.4 精确率 ---
def demo_5_4():
    '''精确率: 宁缺毋滥指标：你喊抓贼的那些人里，到底有几成是真的贼？'''
    # from sklearn.metrics import precision_score
    # prec = precision_score(y_true, y_pred)
    print('Loaded reference snippet for: 精确率')


# --- 5.5 召回率 ---
def demo_5_5():
    '''召回率: 宁错杀不放过指标：真正的贼里面，你到底抓住了几成？'''
    # from sklearn.metrics import recall_score
    # rec = recall_score(y_true, y_pred)
    print('Loaded reference snippet for: 召回率')


# --- 5.6 F1 分数 ---
def demo_5_6():
    '''F1 分数: 精确率和召回率的“端水大师”，只有两者都高，F1才会高，偏科就不行。'''
    # from sklearn.metrics import f1_score
    # f1 = f1_score(y_true, y_pred)
    print('Loaded reference snippet for: F1 分数')


# --- 5.7 ROC 曲线 ---
def demo_5_7():
    '''ROC 曲线: 把松紧门槛从0调到1，画出“抓到真贼比例”随“误伤好人比例”变化的曲线，越往左上角鼓越好。'''
    # from sklearn.metrics import roc_curve
    # fpr, tpr, thresholds = roc_curve(y_true, y_prob)
    print('Loaded reference snippet for: ROC 曲线')


# --- 5.8 AUC ---
def demo_5_8():
    '''AUC: ROC曲线下面的面积：0.5等于瞎猜，1.0是神仙模型，越接近1说明排序区分能力越强。'''
    # from sklearn.metrics import roc_auc_score
    # auc = roc_auc_score(y_true, y_prob)
    print('Loaded reference snippet for: AUC')


# --- 5.9 均方误差 ---
def demo_5_9():
    '''均方误差: 把每次预测偏差平方后再求平均，特别讨厌离谱的大失误。'''
    # from sklearn.metrics import mean_squared_error
    # mse = mean_squared_error(y_true, y_pred)
    print('Loaded reference snippet for: 均方误差')

