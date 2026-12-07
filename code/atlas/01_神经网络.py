"""
01. 神经网络 - 参考代码合集 (14 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 1.1 感知机（Perceptron） ---
def demo_1_1():
    '''感知机（Perceptron）: 最简单的“人工神经元”：给每个输入打权重、求和，超过门槛就输出1，否则输出-1，像用一把直尺把两类点切开。'''
    # from sklearn.linear_model import Perceptron
    # clf = Perceptron(max_iter=1000)
    # clf.fit(X_train, y_train)
    print('Loaded reference snippet for: 感知机（Perceptron）')


# --- 1.2 多层感知机（MLP） ---
def demo_1_2():
    '''多层感知机（MLP）: 把很多感知机排成多层，每层都做非线性变换，就像流水线一样逐层提取特征，从而画出弯曲的分类边界。'''
    # from sklearn.neural_network import MLPClassifier
    # clf = MLPClassifier(hidden_layer_sizes=(64, 32), max_iter=300).fit(X_train, y_train)
    print('Loaded reference snippet for: 多层感知机（MLP）')


# --- 1.3 人工神经网络（ANN） ---
def demo_1_3():
    '''人工神经网络（ANN）: 模仿大脑神经元连接的数学网络，通过不断对比预测与答案的误差来调整连接强弱，自动学会输入到输出的映射。'''
    # import torch.nn as nn
    # model = nn.Sequential(nn.Linear(10, 64), nn.ReLU(), nn.Linear(64, 2))
    print('Loaded reference snippet for: 人工神经网络（ANN）')


# --- 1.4 卷积神经网络（CNN） ---
def demo_1_4():
    '''卷积神经网络（CNN）: 像拿着放大镜（卷积核）在图片上滑动扫描，先找边缘线条，再拼成眼睛耳朵，最后认出整张脸。'''
    # import torch.nn as nn
    # cnn = nn.Sequential(nn.Conv2d(3, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2))
    print('Loaded reference snippet for: 卷积神经网络（CNN）')


# --- 1.5 循环神经网络（RNN） ---
def demo_1_5():
    '''循环神经网络（RNN）: 读书时边看新词边记住前面大意的网络，每一步都把“上一步记忆”和“当前输入”混合起来。'''
    # import torch.nn as nn
    # rnn = nn.RNN(input_size=16, hidden_size=32, batch_first=True)
    print('Loaded reference snippet for: 循环神经网络（RNN）')


# --- 1.6 长短期记忆网络（LSTM） ---
def demo_1_6():
    '''长短期记忆网络（LSTM）: 给RNN装了三个开关（门）：决定忘掉哪些旧记忆、记下哪些新重点、以及当下要输出什么，记性好得多。'''
    # import torch.nn as nn
    # lstm = nn.LSTM(input_size=16, hidden_size=32, batch_first=True)
    print('Loaded reference snippet for: 长短期记忆网络（LSTM）')


# --- 1.7 门控循环单元（GRU） ---
def demo_1_7():
    '''门控循环单元（GRU）: LSTM的轻量版，把三个开关精简成两个，参数更少、训练更快，效果通常不输LSTM。'''
    # import torch.nn as nn
    # gru = nn.GRU(input_size=16, hidden_size=32, batch_first=True)
    print('Loaded reference snippet for: 门控循环单元（GRU）')


# --- 1.8 生成对抗网络（GAN） ---
def demo_1_8():
    '''生成对抗网络（GAN）: 造假画家（生成器）和鉴画专家（判别器）互相博弈：画家越画越真，专家越看越准，最后假画能以假乱真。'''
    # 简化结构示意
    # G = nn.Sequential(nn.Linear(100, 256), nn.ReLU(), nn.Linear(256, 784), nn.Tanh())
    # D = nn.Sequential(nn.Linear(784, 256), nn.LeakyReLU(0.2), nn.Linear(256, 1), nn.Sigmoid())
    print('Loaded reference snippet for: 生成对抗网络（GAN）')


# --- 1.9 自编码器（Autoencoder） ---
def demo_1_9():
    '''自编码器（Autoencoder）: 先把一张高清图压缩成极简“提纲”（编码），再尝试只看提纲把原图画回来（解码），逼迫模型抓住最核心特征。'''
    # enc = nn.Sequential(nn.Linear(784, 64), nn.ReLU())
    # dec = nn.Sequential(nn.Linear(64, 784), nn.Sigmoid())
    print('Loaded reference snippet for: 自编码器（Autoencoder）')


# --- 1.10 注意力机制（Attention） ---
def demo_1_10():
    '''注意力机制（Attention）: 看文章时自动把目光聚焦在关键词上，而不是对每个字平均用力，让模型知道“此刻该重点看哪里”。'''
    # import torch, torch.nn.functional as F
    # def attention(Q, K, V):
    #     scores = Q @ K.transpose(-2, -1) / (Q.size(-1) ** 0.5)
    #     return F.softmax(scores, dim=-1) @ V
    print('Loaded reference snippet for: 注意力机制（Attention）')


# --- 1.11 Transformer ---
def demo_1_11():
    '''Transformer: 彻底抛弃逐字排队的RNN，让句子里所有词同时互相“开会沟通”，是现代大语言模型（LLM）的基石。'''
    # import torch.nn as nn
    # layer = nn.TransformerEncoderLayer(d_model=512, nhead=8, batch_first=True)
    print('Loaded reference snippet for: Transformer')


# --- 1.12 残差网络（ResNet） ---
def demo_1_12():
    '''残差网络（ResNet）: 在深层网络里修“高速公路”，让原始信息可以直接跳过几层传下去，就算叠到上百层也不会学崩。'''
    # Residual Block 逻辑
    # out = F.relu(self.conv2(F.relu(self.conv1(x))) + x)
    print('Loaded reference snippet for: 残差网络（ResNet）')


# --- 1.13 DenseNet ---
def demo_1_13():
    '''DenseNet: 比ResNet更彻底，每一层都能直接看到前面所有层的“笔记”，参数更省且梯度传递极顺畅。'''
    # import torchvision.models as models
    # model = models.densenet121(weights=None)
    print('Loaded reference snippet for: DenseNet')


# --- 1.14 AlexNet ---
def demo_1_14():
    '''AlexNet: 点燃深度学习革命的“第一把火”，证明了深层卷积网络+GPU在图像识别上的压倒性威力。'''
    # import torchvision.models as models
    # model = models.alexnet(weights=None)
    print('Loaded reference snippet for: AlexNet')

