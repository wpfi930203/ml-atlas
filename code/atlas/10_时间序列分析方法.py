"""
10. 时间序列分析方法 - 参考代码合集 (10 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 10.1 自回归 ---
def demo_10_1():
    '''自回归: 用“昨天、前天”的成绩来预测今天的成绩，自己预测自己。'''
    # from statsmodels.tsa.ar_model import AutoReg
    # model = AutoReg(y, lags=3).fit()
    print('Loaded reference snippet for: 自回归')


# --- 10.2 移动平均 ---
def demo_10_2():
    '''移动平均: 看过去几天的“意外波动”来修正今天的预测，把短期噪音平滑掉。'''
    # from statsmodels.tsa.arima.model import ARIMA
    # model = ARIMA(y, order=(0, 0, 2)).fit()
    print('Loaded reference snippet for: 移动平均')


# --- 10.3 自回归滑动平均 ---
def demo_10_3():
    '''自回归滑动平均: 既参考过去几天的实际值，又参考过去几天的意外误差，适合平稳波动的序列。'''
    # from statsmodels.tsa.arima.model import ARIMA
    # model = ARIMA(y, order=(2, 0, 2)).fit()
    print('Loaded reference snippet for: 自回归滑动平均')


# --- 10.4 自回归积分滑动平均 ---
def demo_10_4():
    '''自回归积分滑动平均: 如果数据一直在涨（不平稳），先算每天的“涨幅”（差分）让它平稳下来，再用ARMA预测。'''
    # from statsmodels.tsa.arima.model import ARIMA
    # model = ARIMA(y, order=(2, 1, 2)).fit()
    print('Loaded reference snippet for: 自回归积分滑动平均')


# --- 10.5 向量自回归 ---
def demo_10_5():
    '''向量自回归: 多个指标互相影响（比如房价、利率、通胀），把它们打包一起互相预测。'''
    # from statsmodels.tsa.api import VAR
    # model = VAR(df_multi).fit(maxlags=2)
    print('Loaded reference snippet for: 向量自回归')


# --- 10.6 向量自回归滑动平均 ---
def demo_10_6():
    '''向量自回归滑动平均: VAR的升级版，连多个指标之间的“意外冲击联动”也一起算进去。'''
    # from statsmodels.tsa.statespace.varmax import VARMAX
    # model = VARMAX(df_multi, order=(1, 1)).fit()
    print('Loaded reference snippet for: 向量自回归滑动平均')


# --- 10.7 Prophet ---
def demo_10_7():
    '''Prophet: 业务人员最爱的“傻瓜式”预测神器，把趋势、星期周期、节假日拆开算再加起来。'''
    # from prophet import Prophet
    # m = Prophet().fit(df_ds_y)
    # forecast = m.predict(future)
    print('Loaded reference snippet for: Prophet')


# --- 10.8 Holt-Winters ---
def demo_10_8():
    '''Holt-Winters: 给近期数据更高权重，同时盯紧“当前基准、涨跌势头、周期循环”三件事。'''
    # from statsmodels.tsa.holtwinters import ExponentialSmoothing
    # m = ExponentialSmoothing(y, trend='add', seasonal='add', seasonal_periods=12).fit()
    print('Loaded reference snippet for: Holt-Winters')


# --- 10.9 LSTM 时间序列 ---
def demo_10_9():
    '''LSTM 时间序列: 用记性超好的深度学习网络读历史窗口，擅长捕捉传统公式写不出来的复杂非线性规律。'''
    # lstm = nn.LSTM(input_size=1, hidden_size=32, batch_first=True)
    print('Loaded reference snippet for: LSTM 时间序列')


# --- 10.10 时间序列的 XGBoost 模型 ---
def demo_10_10():
    '''时间序列的 XGBoost 模型: 把“昨天销量、近7天均值、是否周末”做成表格列，直接交给表格之王XGBoost去预测。'''
    # import xgboost as xgb
    # model = xgb.XGBRegressor(n_estimators=100).fit(X_lag_train, y_train)
    print('Loaded reference snippet for: 时间序列的 XGBoost 模型')

