"""
mlkit.py — 12 周项目的公共小工具（只做打印与可选绘图，不封装算法）

每个 weekXX.py 都可以独立运行：
    python code/week03_linear_regression.py
"""
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(BASE_DIR, "outputs")

try:  # matplotlib 是可选的：没装也能跑完所有脚本
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    HAS_MPL = True
except Exception:  # pragma: no cover
    plt = None
    HAS_MPL = False


def banner(week, title, goal):
    print("=" * 66)
    print(f"WEEK {week:02d} | {title}")
    print(f"目标: {goal}")
    print("=" * 66)


def section(title):
    print(f"\n--- {title} " + "-" * max(0, 56 - len(title)))


def kv(key, value, width=24):
    print(f"  {key:<{width}} {value}")


def finish(output, checks):
    print("\n" + "=" * 66)
    print("本周产出")
    print(f"  {output}")
    print("\n自查三问（答不上就顺延，不要跳过）")
    for i, q in enumerate(checks, 1):
        print(f"  {i}. {q}")
    print("=" * 66)


def save_fig(fig, name):
    """保存图片到 code/outputs/；没有 matplotlib 时静默跳过。"""
    if not HAS_MPL or fig is None:
        return
    os.makedirs(OUT_DIR, exist_ok=True)
    path = os.path.join(OUT_DIR, name)
    fig.tight_layout()
    fig.savefig(path, dpi=130)
    print(f"\n[图] 已保存: {path}")
    plt.close(fig)


def save_text(text, name):
    os.makedirs(OUT_DIR, exist_ok=True)
    path = os.path.join(OUT_DIR, name)
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)
    print(f"[文件] 已保存: {path}")
    return path
