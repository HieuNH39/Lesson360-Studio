#!/usr/bin/env python3
"""data-src/sgk_khac.txt (lớp|mã môn|tên sách|đuôi đường dẫn trên taphuan.nxbgd.vn) → js/data/sgkkhac.js.
Đuôi dạng page-N?grade=L là trang danh mục (chưa có đường dẫn riêng của cuốn sách)."""
import json, os
r = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
o = [[int(a), b, c, d] for a, b, c, d in (l.rstrip('\n').split('|') for l in open(os.path.join(r, 'data-src/sgk_khac.txt'), encoding='utf-8') if l.strip())]
open(os.path.join(r, 'js/data/sgkkhac.js'), 'w', encoding='utf-8').write('/* Sách các môn mở rộng trong Bộ SGK thống nhất – sinh bởi tools/build_sgk_khac.py, không sửa tay. */\nwindow.L360_SGK_KHAC=' + json.dumps(o, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(o), 'sách')
