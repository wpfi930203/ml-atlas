"""
21. 聚类算法 - 参考代码合集 (9 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 21.1 K-means ---
def demo_21_1():
    '''K-means: 先随便插K面旗子当中心，大家各自站到最近的旗子旁，再把旗子挪到人群正中间，反复几轮就分好堆了。'''
    # from sklearn.cluster import KMeans
    # labels = KMeans(n_clusters=3, n_init='auto').fit_predict(X)
    print('Loaded reference snippet for: K-means')


# --- 21.2 层次聚类 ---
def demo_21_2():
    '''层次聚类: 像画家族族谱：先把最像的两个人合成小家庭，再把相近家庭合成大家族，想分几类就从哪层剪一刀。'''
    # from sklearn.cluster import AgglomerativeClustering
    # labels = AgglomerativeClustering(n_clusters=3).fit_predict(X)
    print('Loaded reference snippet for: 层次聚类')


# --- 21.3 DBSCAN ---
def demo_21_3():
    '''DBSCAN: 只要人群够密集就能连成一片，哪怕长成弯月形、环形也能认出来，落单的自动标为噪点。'''
    # from sklearn.cluster import DBSCAN
    # labels = DBSCAN(eps=0.5, min_samples=5).fit_predict(X)
    print('Loaded reference snippet for: DBSCAN')


# --- 21.4 GMM ---
def demo_21_4():
    '''GMM: 允许簇长成倾斜的椭圆形，而且不强行一刀切，而是告诉你“70%像A类，30%像B类”。'''
    # from sklearn.mixture import GaussianMixture
    # labels = GaussianMixture(n_components=3).fit_predict(X)
    print('Loaded reference snippet for: GMM')


# --- 21.5 均值漂移 ---
def demo_21_5():
    '''均值漂移: 每个人不断往周围人最扎堆的方向挪动，最后大家自然聚集在几个热闹广场上。'''
    # from sklearn.cluster import MeanShift
    # labels = MeanShift().fit_predict(X)
    print('Loaded reference snippet for: 均值漂移')


# --- 21.6 谱聚类 ---
def demo_21_6():
    '''谱聚类: 先把点连成关系网，用图论“切蛋糕”的方法把联系最弱的地方剪开，专治奇形怪状的簇。'''
    # from sklearn.cluster import SpectralClustering
    # labels = SpectralClustering(n_clusters=3).fit_predict(X)
    print('Loaded reference snippet for: 谱聚类')


# --- 21.7 Mini-Batch K-means ---
def demo_21_7():
    '''Mini-Batch K-means: K-means的极速省电版：每次只抽一小撮人来挪旗子，百万数据也能秒级分群。'''
    # from sklearn.cluster import MiniBatchKMeans
    # labels = MiniBatchKMeans(n_clusters=3, batch_size=256).fit_predict(X)
    print('Loaded reference snippet for: Mini-Batch K-means')


# --- 21.8 Birch ---
def demo_21_8():
    '''Birch: 边读数据边把扎堆的点打包成压缩摘要树，内存极省，专啃超大规模数据。'''
    # from sklearn.cluster import Birch
    # labels = Birch(n_clusters=3).fit_predict(X)
    print('Loaded reference snippet for: Birch')


# --- 21.9 模糊 C 均值 ---
def demo_21_9():
    '''模糊 C 均值: 温柔版K-means：允许一个样本脚踏多条船，同时以不同百分比归属于好几个类别。'''
    # 可使用 scikit-fuzzy: skfuzzy.cluster.cmeans(data.T, c=3, m=2, error=0.005, maxiter=1000)
    print('Loaded reference snippet for: 模糊 C 均值')

