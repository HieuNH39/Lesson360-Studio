#!/usr/bin/env python3
"""Sinh js/data/nlai2422.js từ data/nlai2422.json (yêu cầu cần đạt năng lực AI, QĐ 2422/QĐ-BGDĐT)."""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(R + "/data/nlai2422.json", encoding="utf-8"))
for ma in d["yccd"]:
    lop, cd, so = ma.split(".")
    assert cd in d["chuDe"] and 6 <= int(lop) <= 12, ma
open(R + "/js/data/nlai2422.js", "w", encoding="utf-8").write("/* Yêu cầu cần đạt về năng lực AI theo Quyết định 2422/QĐ-BGDĐT (ý tóm tắt). Sinh từ data/nlai2422.json bằng tools/build_nlai.py, không sửa tay. */\nwindow.L360_NLAI=" + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ";\n")
print(len(d["yccd"]), "yêu cầu cần đạt")
