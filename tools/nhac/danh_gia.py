"""Kiểm và chấm một bài: python3 danh_gia.py <mã>… → ảnh và bảng chấm ở /home/claude/bu/xem/nhac/<mã>.md
Phần số đo do máy tính; phần điểm và lời nhận xét lấy từ biến CHAM trong tệp b_<mã>.py (người soạn tự chấm theo bản phối và số đo, không phải bằng tai)."""
import sys, importlib, warnings; warnings.filterwarnings('ignore')
from phoi import *
import kiem
TC = ['Giai điệu nhớ được sau một lần nghe', 'Không có đoạn trống hoặc rối', 'Chuyển đoạn mượt', 'Khác các bài trước']
def mot(k):
    m = importlib.import_module('b_' + k); r = kiem.bai(k); P = r['P']; C = m.CHAM; o_s = P['nhip'] * P['q']; D = P['doan']; ed = [o for _, o in D] + [P['o']]; be = {a: b for a, b in P['be'].items()}
    def mat(a, b): return sum(1 for ns, _, _ in be.values() for n in ns if a * P['nhip'] <= n[5] < b * P['nhip']) / (b - a)
    def so(a, b): return sum(1 for ns, _, _ in be.values() if any(a * P['nhip'] <= n[5] < b * P['nhip'] for n in ns))
    L = [f"# {k} – {P['ten']}", '', f"![Kiểm tra]({k}.png)", '', C['mo'], '', f"- Dài {r['dai'] // 60:.0f} phút {r['dai'] % 60:.0f} giây; {P['bpm']:g} nhịp/phút; hết bài nối về giây {P['diem'][0]:.0f} (đoạn {[t for t, o in D if o * o_s <= P['diem'][0] + .1][-1]}), không về đầu.", f"- Mức {r['lufs']:.1f} LUFS, đỉnh thật {r['tp']:.1f} dBTP, tệp {r['mb']:.2f} MB.", f"- {r['hop']:.0f}% thời lượng giai điệu là nốt hợp âm, {r['cang']:.1f}% là nốt nghịch dài. Hai đoạn tám ô giống nhau nhất: {r['lap'][2]:.2f} (1 là y hệt).", f"- Chỗ nối vòng đổi phổ mạnh hơn {r['noi']:.0f}% vạch nhịp trong bài; lặng nhất {r['im']:.0f} dB (giây {r['im_t']:.0f}).", f"- Mẫu chạm trần: {r['vo']}. Câu giai điệu hai ô lặp y hệt nhiều nhất {r['lap_cau'][0]} lần (ô {', '.join(str(x + 1) for x in r['lap_cau'][1][0]) if r['lap_cau'][1] else '–'}).", '', '| Đoạn | Từ giây | Số ô | LUFS | Giai điệu so với nền (dB) | Số bè | Nốt mỗi giây | Độ sáng phổ (Hz) |', '|---|---|---|---|---|---|---|---|']
    for (t, o), o2, e, (_, nb, _), (_, md, sg, _) in zip(D, ed[1:], r['e'], P['noi_bat'], r['sd']): L.append(f"| {t} | {o * o_s:.0f} | {o2 - o} | {e} | {'' if nb is None else nb} | {so(o, o2)} | {md} | {sg} |")
    L += ['', '## Tự chấm', '', 'Chấm theo bản phối và số đo, chưa ai nghe bằng tai.', '', '| Tiêu chí | Điểm | Căn cứ |', '|---|---|---|'] + [f'| {t} | {d}/10 | {n} |' for t, (d, n) in zip(TC, C['diem'])] + ['', '## Đã sửa khi làm', ''] + [f'- {x}' for x in C['sua']] + ['']
    open(f'{XEM}/{k}.md', 'w', encoding='utf-8').write('\n'.join(L)); sd = r['sd']; print(f"   KIỂM {k}: dài {r['dai']:.0f} s · {r['lufs']:.1f} LUFS · đỉnh {r['tp']:.1f} dBTP · vỡ {r['vo']} · lặng nhất {r['im']:.0f} dB ở giây {r['im_t']:.0f} · câu lặp y hệt tối đa {r['lap_cau'][0]} lần {r['lap_cau'][1]} · mật độ {min(x[1] for x in sd)}–{max(x[1] for x in sd)} nốt/s · độ sáng {min(x[2] for x in sd)}–{max(x[2] for x in sd)} Hz · nối gắt hơn {r['noi']:.0f}%\n   " + ' | '.join(f'{t} {a}/{b}/{c}' for t, a, b, c in sd))
if __name__ == '__main__': [mot(k) for k in sys.argv[1:]]
