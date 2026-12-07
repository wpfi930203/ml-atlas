"""
08. 损失函数 - 参考代码合集 (10 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 8.1 均方误差 ---
def demo_8_1():
    '''均方误差: 误差越大，惩罚按平方暴涨，逼着模型绝不能犯大错。'''
    # mse = np.mean((y - y_hat) ** 2)
    print('Loaded reference snippet for: 均方误差')


# --- 8.2 均方根误差 ---
def demo_8_2():
    '''均方根误差: 把MSE开个根号，变回原来的单位（比如元、米），一眼看懂平均差了多少。'''
    # rmse = np.sqrt(np.mean((y - y_hat) ** 2))
    print('Loaded reference snippet for: 均方根误差')


# --- 8.3 平均绝对误差 ---
def demo_8_3():
    '''平均绝对误差: 直接算误差绝对值的平均，对偶尔出现的离群点更宽容。'''
    # mae = np.mean(np.abs(y - y_hat))
    print('Loaded reference snippet for: 平均绝对误差')


# --- 8.4 交叉熵损失 ---
def demo_8_4():
    '''交叉熵损失: 正确答案给的概率越高，扣分越少；如果给正确答案的概率接近0，扣分直接爆表。'''
    # import torch.nn as nn
    # loss = nn.CrossEntropyLoss()(logits, targets)
    print('Loaded reference snippet for: 交叉熵损失')


# --- 8.5 二元交叉熵损失 ---
def demo_8_5():
    '''二元交叉熵损失: 专门评判“是/否”概率预测准不准的打分尺。'''
    # import torch.nn as nn
    # loss = nn.BCEWithLogitsLoss()(logits, targets.float())
    print('Loaded reference snippet for: 二元交叉熵损失')


# --- 8.6 平方合页损失 ---
def demo_8_6():
    '''平方合页损失: 不仅要求分类正确，还要求离分界线留出安全距离，越界了就按平方重罚。'''
    # loss = np.mean(np.maximum(0, 1 - y * y_hat) ** 2)
    print('Loaded reference snippet for: 平方合页损失')


# --- 8.7 对数似然损失 ---
def demo_8_7():
    '''对数似然损失: 把模型预测对的概率取负对数，概率越大损失越接近0。'''
    # import torch.nn as nn
    # loss = nn.NLLLoss()(log_probs, targets)
    print('Loaded reference snippet for: 对数似然损失')


# --- 8.8 Huber 损失 ---
def demo_8_8():
    '''Huber 损失: 聪明的两面派：小误差时像MSE一样精细打磨，遇到离群大误差时切换成MAE防止被带偏。'''
    # import torch.nn as nn
    # loss = nn.HuberLoss(delta=1.0)(y_hat, y)
    print('Loaded reference snippet for: Huber 损失')


# --- 8.9 KL 散度 ---
def demo_8_9():
    '''KL 散度: 用来衡量学生模型输出的概率分布和老师模型有多像，越小越一致。'''
    # import torch.nn as nn
    # loss = nn.KLDivLoss(reduction='batchmean')(log_q, p)
    print('Loaded reference snippet for: KL 散度')


# --- 8.10 余弦相似性损失 ---
def demo_8_10():
    '''余弦相似性损失: 只看两个向量指的方向一不一致，方向完全相同损失为0，背道而驰损失最大。'''
    # import torch.nn as nn
    # loss = nn.CosineEmbeddingLoss()(u, v, target)
    print('Loaded reference snippet for: 余弦相似性损失')

