"""
19. 降维技术 - 参考代码合集 (11 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 19.1 主成分分析 ---
def demo_19_1():
    '''主成分分析: 找一个最佳拍照角度，让三维物体拍成二维照片时尽量不重叠、保留最多细节。'''
    # from sklearn.decomposition import PCA
    # X_2d = PCA(n_components=2).fit_transform(X)
    print('Loaded reference snippet for: 主成分分析')


# --- 19.2 线性判别分析 ---
def demo_19_2():
    '''线性判别分析: 带着标签找投影角度：不仅要降维，还要让不同类别的点投影后离得越远越好、同类越抱团越好。'''
    # from sklearn.discriminant_analysis import LinearDiscriminantAnalysis
    # X_lda = LinearDiscriminantAnalysis(n_components=2).fit_transform(X, y)
    print('Loaded reference snippet for: 线性判别分析')


# --- 19.3 独立成分分析 ---
def demo_19_3():
    '''独立成分分析: “鸡尾酒会问题”神器：在嘈杂派对里把同时响起的人声和音乐声彻底拆分成独立音轨。'''
    # from sklearn.decomposition import FastICA
    # X_ica = FastICA(n_components=2).fit_transform(X)
    print('Loaded reference snippet for: 独立成分分析')


# --- 19.4 因子分析 ---
def demo_19_4():
    '''因子分析: 透过表面一堆测试题得分，反推出背后隐藏的“语文天赋、数学天赋”等少数潜藏因子。'''
    # from sklearn.decomposition import FactorAnalysis
    # X_fa = FactorAnalysis(n_components=2).fit_transform(X)
    print('Loaded reference snippet for: 因子分析')


# --- 19.5 局部线性嵌入 ---
def demo_19_5():
    '''局部线性嵌入: 把卷起来的瑞士卷蛋糕轻轻摊平，保证每个葡萄干和它周围邻居的相对位置不变。'''
    # from sklearn.manifold import LocallyLinearEmbedding
    # X_lle = LocallyLinearEmbedding(n_components=2).fit_transform(X)
    print('Loaded reference snippet for: 局部线性嵌入')


# --- 19.6 Isomap ---
def demo_19_6():
    '''Isomap: 在弯曲表面上不抄直线近道，而是沿着表面走“爬山距离”，从而忠实展开弯曲空间。'''
    # from sklearn.manifold import Isomap
    # X_iso = Isomap(n_components=2).fit_transform(X)
    print('Loaded reference snippet for: Isomap')


# --- 19.7 奇异值分解 ---
def demo_19_7():
    '''奇异值分解: 矩阵的万能拆解术，保留前几个最大的奇异值就能用极小体积还原图片或推荐矩阵的主体。'''
    # from sklearn.decomposition import TruncatedSVD
    # X_svd = TruncatedSVD(n_components=2).fit_transform(X)
    print('Loaded reference snippet for: 奇异值分解')


# --- 19.8 t-SNE ---
def demo_19_8():
    '''t-SNE: 最惊艳的2D画图神器，能把高维数据里物以类聚的小团体在平面上画得清清楚楚。'''
    # from sklearn.manifold import TSNE
    # X_tsne = TSNE(n_components=2, perplexity=30).fit_transform(X)
    print('Loaded reference snippet for: t-SNE')


# --- 19.9 UMAP ---
def demo_19_9():
    '''UMAP: t-SNE的现代接班人：跑得快得多，既能看清局部小团体，又不容易把全局远近关系搞乱。'''
    # import umap
    # X_umap = umap.UMAP(n_components=2).fit_transform(X)
    print('Loaded reference snippet for: UMAP')


# --- 19.10 核 PCA ---
def demo_19_10():
    '''核 PCA: 先用核函数把扭曲的数据拉直，再做PCA，专门对付普通PCA搞不定的环形、螺旋形数据。'''
    # from sklearn.decomposition import KernelPCA
    # X_kpca = KernelPCA(n_components=2, kernel='rbf').fit_transform(X)
    print('Loaded reference snippet for: 核 PCA')


# --- 19.11 多维尺度分析（MDS） ---
def demo_19_11():
    '''多维尺度分析（MDS）: 只给你一张全国各城市之间的里程表，让你反推出一张中国地图来。'''
    # from sklearn.manifold import MDS
    # X_mds = MDS(n_components=2).fit_transform(X)
    print('Loaded reference snippet for: 多维尺度分析（MDS）')

