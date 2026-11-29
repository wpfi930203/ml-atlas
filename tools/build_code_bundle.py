"""
把 code/week*.py 打包成静态站点可直接读取的 data/code-samples.js。

用法（在仓库根目录）：
    python tools/build_code_bundle.py

修改过任何 weekXX.py 之后重新跑一次即可，网页不需要联网。
"""
import json
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CODE_DIR = os.path.join(BASE, "code")
OUT = os.path.join(BASE, "data", "code-samples.js")

files = []
for name in sorted(os.listdir(CODE_DIR)):
    if name.startswith("week") and name.endswith(".py"):
        files.append(name)
files.append("mfg_data.py")
files.append("mlkit.py")

bundle = {}
for name in files:
    if name == "mlkit.py":
        key = "mlkit"
    elif name == "mfg_data.py":
        key = "mfg_data"
    else:
        key = name.replace(".py", "").split("_")[0]
    with open(os.path.join(CODE_DIR, name), encoding="utf-8") as f:
        bundle[key] = {"file": name, "code": f.read()}

with open(OUT, "w", encoding="utf-8") as f:
    f.write("/* 自动生成，请勿手改。重新生成：python tools/build_code_bundle.py */\n")
    f.write("window.ML_CODE = ")
    f.write(json.dumps(bundle, ensure_ascii=False, indent=1))
    f.write(";\n")

size = os.path.getsize(OUT) / 1024
print(f"已生成 {OUT}（{len(bundle)} 个文件，{size:.1f} KB）")
