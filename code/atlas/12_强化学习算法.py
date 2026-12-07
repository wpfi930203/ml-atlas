"""
12. 强化学习算法 - 参考代码合集 (2 项)
运行前请确保已安装 requirements.txt 中的依赖。
"""
import numpy as np


# --- 12.1 Q-learning ---
def demo_12_1():
    '''Q-learning: 胆大激进的“理论派”：边走边学，更新经验时总是假设下一步会走最完美的那步，不管自己实际探索时多冒失。'''
    # Q[s, a] += alpha * (r + gamma * np.max(Q[s_next]) - Q[s, a])
    print('Loaded reference snippet for: Q-learning')


# --- 12.2 SARSA ---
def demo_12_2():
    '''SARSA: 稳重谨慎的“实战派”：走悬崖边时会考虑自己可能手滑（探索），因此更倾向于走安全但稍远的路。'''
    # Q[s, a] += alpha * (r + gamma * Q[s_next, a_next] - Q[s, a])
    print('Loaded reference snippet for: SARSA')

