"""Dựng các bài tự soạn: python3 dung.py phoden sanhe …  (thêm --xem để vẽ ảnh kiểm tra)"""
import sys, time, importlib, warnings; warnings.filterwarnings('ignore')
if __name__ == '__main__':
    for k in [a for a in sys.argv[1:] if a[0] != '-']:
        t = time.time(); b, o = importlib.import_module('b_' + k).bai(); b.xuat(noi='--noi' in sys.argv, **o); print(f'   dựng {time.time() - t:.0f} s', flush=True)
        if '--xem' in sys.argv: import kiem; kiem.bai(k)
