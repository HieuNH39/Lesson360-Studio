#!/usr/bin/env python3
"""Dựng dữ liệu phân hệ Ngân hàng & đề (lớp 6–12) từ data-src/nh/.

  data-src/nh/taxonomy.json   danh mục (cấp học, môn, mức độ, dạng câu, trạng thái, nguồn, giấy phép, mẫu ma trận…)
  data-src/nh/q/*.txt         câu hỏi khởi tạo, mỗi tệp một môn – một lớp (định dạng gọn, xem ghi chú dưới)

Sinh ra:
  data/nh/taxonomy.json, data/nh/q/<môn>-<lớp>.json, data/nh/index.json, data/nh/hoclieu.json

Định dạng tệp câu hỏi (mỗi câu cách nhau một dòng trống):
  @shard <môn> <lớp>
  @sgk <mã sách> [<mã sách> …]           lấy chủ đề, bài từ mục lục Bộ SGK thống nhất (js/data/sgk.js)
  @cd <mã> | <tên chủ đề> | <học kì 0/1/2>
  @bai <mã chủ đề> | <mã bài> | <tên bài>
  @yc <mã chủ đề> | <yêu cầu cần đạt (tóm lược)>
  @tl <mã> | <loại tư liệu> | <tiêu đề> | <nguồn (tuỳ chọn)>
     …nội dung: dòng “| a | b |” là hàng bảng, “chart: bar|line|pie | Nhãn: x, y | Chuỗi (đơn vị): 1, 2” là biểu đồ…
  @end
  Q <dạng> <mức> <chủ đề>[/<bài>] [dk=1..5] [d=điểm] [tg=giây] [tl=<mã tư liệu>] [kt=<kiểu tư liệu>] [tl2=<kiểu tự luận>] [yc=<số thứ tự yccđ>]
  <nội dung câu hỏi – một hay nhiều dòng>
  A. …  /  *B. … (dấu * = đáp án đúng; chọn nhiều thì nhiều dấu *)
  a) … |Đ   hoặc |S                       (đúng – sai)
  - vế trái => vế phải                    (ghép đôi, ghi cặp đúng)
  1. …                                    (sắp xếp, ghi theo thứ tự đúng)
  DA: đáp án                              (trả lời ngắn, điền khuyết: nhiều chỗ trống cách nhau “;”)
  LG: lời giải / giải thích
  HDC: hướng dẫn chấm (các dòng “- … (0,5 điểm)”)
"""
import json, os, re, glob, hashlib, sys, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'data-src/nh')
OUT = os.path.join(ROOT, 'data/nh')
TAX = json.load(open(os.path.join(SRC, 'taxonomy.json'), encoding='utf-8'))
SUBJ = {s['id']: s for s in TAX['subjects']}
DANG = {d['id']: d for d in TAX['dang']}
MD = [m['id'] for m in TAX['md']]
TLOAI = {t['id'] for t in TAX['tuLieu']}
TL2 = {t['id'] for t in TAX['tuLuan']}
TODAY = '2026-12-28'
SEED_SRC = {
    'loai': 'ai',
    'ten': 'Lesson 360° – bộ câu hỏi khởi tạo theo yêu cầu cần đạt của Chương trình GDPT 2018',
    'tacGia': 'Lesson 360° Studio',
    'luc': TODAY,
    'phep': 'noi-bo',
    'pham': ['day-hoc', 'tai-xuong', 'phan-phoi'],
    'xm': 'chua',
    'ghiChu': 'Nội dung AI tạo mới, không sao chép SGK hay đề thương mại; chưa qua thẩm định chuyên môn – cần giáo viên kiểm duyệt trước khi dùng chính thức.'
}


def load_sgk():
    d = open(os.path.join(ROOT, 'js/data/sgk.js'), encoding='utf-8').read()
    d = d[d.index('['):d.rindex(']') + 1]
    return {b['id']: b for b in json.loads(d)}


SGK = load_sgk()


def load_edu():
    p = os.path.join(ROOT, 'js/data/eduhistory.js')
    if not os.path.exists(p):
        return []
    t = open(p, encoding='utf-8').read()
    m = re.search(r'bai:(\[\[.*?\]\])\s*[,}]', t, re.S)
    return json.loads(m.group(1)) if m else []


EDU = load_edu()


def edu_topics(grade):
    """Lịch sử THCS: chương – bài theo mục lục EduHistory Studio (SGK Kết nối tri thức)."""
    cds, by = [], {}
    for r in EDU:
        if r[1] != grade:
            continue
        chap = r[4]
        if chap not in by:
            by[chap] = {'id': f'c{len(cds) + 1}', 'ten': chap, 'hk': 0, 'bai': [], 'yc': [], 'sgk': f'lsdl-{grade}'}
            cds.append(by[chap])
        label = r[2]
        by[chap]['bai'].append({'id': 'b' + slug(label.replace('Bài', '')), 'ten': f'{label}. {r[3]}', 'trang': r[5] if len(r) > 5 else None})
    if not cds:
        raise Err(f'không có mục lục Lịch sử lớp {grade} trong eduhistory.js')
    return cds


def slug(s):
    s = re.sub(r'[^0-9a-zA-Z]+', '', s.lower().replace('đ', 'd'))
    return s or 'x'


def norm(s):
    return re.sub(r'\s+', ' ', re.sub(r'[^\w\s]', ' ', s.lower())).strip()


def norm_sym(s):
    """So trùng giữ nguyên kí hiệu toán học (dấu âm, phân số, mũ…): chỉ bỏ khác biệt chữ hoa/thường và khoảng trắng."""
    return re.sub(r'\s+', ' ', s.lower().replace('−', '-')).strip(' .')


class Err(Exception):
    pass


def sgk_topics(book_ids):
    cds, n = [], 0
    for bid in book_ids:
        b = SGK.get(bid)
        if not b:
            raise Err(f'không có sách {bid} trong js/data/sgk.js')
        hk = 1 if re.search(r'-1$', bid) else 2 if re.search(r'-2$', bid) and bid.startswith('nv-') else 0
        cur = None
        for it in b['items']:
            if it[0] == 'C':
                n += 1
                cur = {'id': f'c{n}', 'ten': it[1], 'hk': hk, 'bai': [], 'yc': [], 'sgk': bid}
                cds.append(cur)
            else:
                label, title = it[1], it[2]
                bid2 = 'b' + slug(label)
                ten = (f'Bài {label}. ' if re.match(r'^\d', label) else f'{label}. ') + title
                if cur is not None:
                    cur['bai'].append({'id': bid2, 'ten': ten, 'trang': it[3] if len(it) > 3 else None})
                else:
                    cds.append({'id': bid2, 'ten': ten, 'hk': hk, 'bai': [], 'yc': [], 'sgk': bid, 'trang': it[3] if len(it) > 3 else None})
    return cds


def parse_table_or_chart(lines):
    """Nội dung tư liệu: văn bản, bảng, biểu đồ."""
    blocks, rows, para = [], [], []

    def flush():
        nonlocal rows, para
        if rows:
            blocks.append({'t': 'table', 'rows': rows})
            rows = []
        if para:
            blocks.append({'t': 'p', 'text': '\n'.join(para)})
            para = []
    for ln in lines:
        if ln.startswith('|'):
            if para:
                flush()
            rows.append([c.strip() for c in ln.strip().strip('|').split('|')])
        elif ln.startswith('chart:'):
            flush()
            parts = [p.strip() for p in ln[6:].split('|')]
            kind = parts[0]
            lab = parts[1].split(':', 1)
            series = []
            for p in parts[2:]:
                name, vals = p.split(':', 1)
                m = re.match(r'(.*?)\s*\((.*)\)\s*$', name.strip())
                series.append({'name': (m.group(1) if m else name).strip(), 'unit': m.group(2) if m else '', 'values': [float(v.replace(',', '.')) if re.match(r'^-?[\d.,]+$', v.strip()) else None for v in vals.split(';')]})
            blocks.append({'t': 'chart', 'kind': kind, 'axis': lab[0].strip(), 'labels': [x.strip() for x in lab[1].split(';')], 'series': series})
        elif not ln.strip():
            flush()
        else:
            if rows:
                flush()
            para.append(ln.rstrip())
    flush()
    return blocks


OPT = re.compile(r'^(\*)?([A-H])[.)]\s+(.*)$')
TF = re.compile(r'^([a-h])\)\s+(.*?)\s*\|\s*(Đ|S)\s*$')
MATCH = re.compile(r'^-\s+(.*?)\s*=>\s*(.*)$')
ORDER = re.compile(r'^(\d+)[.)]\s+(.*)$')


def parse_q(head, body, shard, tls, cdmap, fname, lineno):
    hp = head.split()
    if len(hp) < 4:
        raise Err(f'{fname}:{lineno}: dòng Q thiếu dạng/mức/chủ đề')
    dang, md, where = hp[1], hp[2], hp[3]
    if dang not in DANG:
        raise Err(f'{fname}:{lineno}: dạng câu “{dang}” không có')
    if md not in MD:
        raise Err(f'{fname}:{lineno}: mức độ “{md}” không có')
    cd, bai = (where.split('/', 1) + [''])[:2]
    if cd not in cdmap:
        # cho phép ghi mã bài, tự tìm chủ đề chứa bài
        found = [c for c in cdmap.values() if any(b['id'] == cd for b in c['bai'])]
        if found:
            bai, cd = cd, found[0]['id']
        else:
            raise Err(f'{fname}:{lineno}: chủ đề/bài “{where}” không có trong {shard}')
    if bai and not any(b['id'] == bai for b in cdmap[cd]['bai']):
        raise Err(f'{fname}:{lineno}: bài “{bai}” không thuộc chủ đề {cd}')
    kv = dict(p.split('=', 1) for p in hp[4:] if '=' in p)
    q = {'dang': dang, 'md': md, 'cd': cd}
    if bai:
        q['bai'] = bai
    stem, opts, tfs, pairs, order, da, lg, hdc, yctext = [], [], [], [], [], None, [], [], None
    mode = 'stem'
    for ln in body:
        s = ln.rstrip()
        if s.startswith('LG:'):
            mode = 'lg'; lg.append(s[3:].strip()); continue
        if s.startswith('HDC:'):
            mode = 'hdc'
            if s[4:].strip():
                hdc.append(s[4:].strip())
            continue
        if s.startswith('DA:'):
            da = s[3:].strip(); mode = 'da'; continue
        if s.startswith('YC:'):
            yctext = s[3:].strip(); continue
        if mode == 'lg':
            lg.append(s); continue
        if mode == 'hdc':
            hdc.append(s); continue
        m = OPT.match(s) if dang in ('mcq', 'multi') else None
        if m:
            opts.append((bool(m.group(1)), m.group(3).strip())); mode = 'opt'; continue
        m = TF.match(s) if dang == 'tf' else None
        if m:
            tfs.append((m.group(2).strip(), m.group(3) == 'Đ')); mode = 'opt'; continue
        m = MATCH.match(s) if dang == 'match' else None
        if m:
            pairs.append([m.group(1).strip(), m.group(2).strip()]); mode = 'opt'; continue
        m = ORDER.match(s) if dang == 'order' and mode != 'stem' or (dang == 'order' and ORDER.match(s) and stem) else None
        if m:
            order.append(m.group(2).strip()); mode = 'opt'; continue
        if mode == 'opt' and dang in ('mcq', 'multi') and opts:
            opts[-1] = (opts[-1][0], opts[-1][1] + '\n' + s); continue
        stem.append(s)
    q['de'] = '\n'.join(stem).strip()
    if not q['de']:
        raise Err(f'{fname}:{lineno}: câu không có nội dung')
    E = lambda m: Err(f'{fname}:{lineno}: {m}')
    if dang == 'mcq':
        if len(opts) < 2:
            raise E('trắc nghiệm cần ít nhất 2 phương án')
        if sum(1 for o in opts if o[0]) != 1:
            raise E('trắc nghiệm nhiều lựa chọn cần đúng 1 đáp án (dấu *)')
        if len({norm_sym(o[1]) for o in opts}) != len(opts):
            raise E('có phương án trùng nhau')
        q['pa'] = [o[1] for o in opts]
        q['da'] = 'ABCDEFGH'[[o[0] for o in opts].index(True)]
    elif dang == 'multi':
        if len(opts) < 3 or sum(1 for o in opts if o[0]) < 2:
            raise E('chọn nhiều cần ≥3 phương án, ≥2 đáp án đúng')
        q['pa'] = [o[1] for o in opts]
        q['da'] = ['ABCDEFGH'[i] for i, o in enumerate(opts) if o[0]]
    elif dang == 'tf':
        if len(tfs) < 2:
            raise E('đúng – sai cần ít nhất 2 ý')
        q['pa'] = [t[0] for t in tfs]
        q['da'] = [t[1] for t in tfs]
    elif dang == 'match':
        if len(pairs) < 3:
            raise E('ghép đôi cần ít nhất 3 cặp')
        q['pa'] = pairs
        q['da'] = list(range(len(pairs)))
    elif dang == 'order':
        if len(order) < 3:
            raise E('sắp xếp cần ít nhất 3 mục')
        q['pa'] = order
        q['da'] = list(range(len(order)))
    elif dang in ('short', 'fill'):
        if not da:
            raise E('thiếu dòng DA: (đáp án)')
        q['da'] = da
        if dang == 'fill':
            blanks = len(re.findall(r'_{3,}', q['de']))
            ans = [a.strip() for a in da.split(';')]
            if blanks != len(ans):
                raise E(f'điền khuyết: {blanks} chỗ trống nhưng {len(ans)} đáp án')
            q['da'] = ans
    elif dang == 'essay':
        if not hdc:
            raise E('tự luận cần HDC: (hướng dẫn chấm)')
        if da:
            q['da'] = da
    if lg and ' '.join(lg).strip():
        q['lg'] = '\n'.join(lg).strip()
    if hdc:
        q['hdc'] = '\n'.join(x for x in hdc).strip()
    if dang not in ('essay',) and not lg and dang != 'match' and dang != 'order':
        pass
    # điểm, thời gian, độ khó
    dk_def = {'NB': 1, 'TH': 2, 'VD': 3, 'VDC': 4}[md]
    q['dk'] = int(kv.get('dk', dk_def))
    if not 1 <= q['dk'] <= 5:
        raise E('độ khó 1–5')
    d = DANG[dang]
    q['diem'] = float(str(kv.get('d', d['diem'])).replace(',', '.'))
    tg_def = d['tg'] if dang != 'mcq' else {'NB': 45, 'TH': 60, 'VD': 90, 'VDC': 120}[md]
    if dang == 'essay':
        tg_def = int(max(180, q['diem'] * 420))
    q['tg'] = int(kv.get('tg', tg_def))
    if 'tl' in kv:
        if kv['tl'] not in tls:
            raise E(f'tư liệu {kv["tl"]} chưa khai báo')
        q['tl'] = kv['tl']
    if 'kt' in kv:
        if kv['kt'] not in TLOAI:
            raise E(f'kiểu tư liệu {kv["kt"]} không có')
        q['kt'] = kv['kt']
    elif 'tl' in kv:
        q['kt'] = tls[kv['tl']]['loai']
    if 'tl2' in kv:
        if kv['tl2'] not in TL2:
            raise E(f'kiểu tự luận {kv["tl2"]} không có')
        q['tl2'] = kv['tl2']
    yc_list = cdmap[cd]['yc']
    if yctext:
        q['yc'] = yctext
    elif 'yc' in kv:
        k = int(kv['yc']) - 1
        if not 0 <= k < len(yc_list):
            raise E('yc= vượt danh sách yêu cầu cần đạt')
        q['yc'] = yc_list[k]['t']
    elif len(yc_list) == 1:
        q['yc'] = yc_list[0]['t']
    return q


# ---------- Vị trí đáp án ----------
# Phương án dẫn chiếu (“Cả A và B”) giữ nguyên chỗ; phương án toàn số, năm thì xếp tăng dần; còn lại rải đều A–D theo từng bộ môn – lớp.
REF = re.compile(r'(cả\s+[A-H]\s*(và|,|lẫn)|[A-H]\s+và\s+[A-H]\b|(tất\s+)?cả\s+(các\s+)?(phương án|đáp án|ý|câu)\s*(trên|đều)|(ba|bốn|các)\s+(phương án|đáp án|ý)\s+trên|không\s+(có\s+)?(phương án|đáp án|ý)\s+nào)', re.I)
SO = re.compile(r'^\s*(?:năm\s+|khoảng\s+|thế kỉ\s+)?[-–−]?\d[\d.,]*(?:\s*(?:%|km²?|m²?|cm²?|kg|g|tấn|năm|tuổi|người|triệu|nghìn|tỉ|lần|ngày|°C|°|V|A|Ω|J|N|W|mol|lít))?\s*(?:TCN)?\s*\.?$', re.I)


def bam(t):
    return int(hashlib.sha1(t.encode()).hexdigest()[:8], 16)


def gia_tri(t):
    x = re.search(r'-?\d+(?:\.\d+)?', re.sub(r'\.(?=\d{3}\b)', '', re.sub(r'[–−]', '-', t)).replace(',', '.'))
    v = float(x.group(0)) if x else 0
    return -abs(v) if 'TCN' in t else v


def can_bang(key, qs):
    moc = {}
    for q in qs:
        n = len(q.get('pa', []))
        if q['dang'] != 'mcq' or n < 3 or any(REF.search(p) for p in q['pa']):
            continue
        a = 'ABCDEFGH'.index(q['da'])
        if all(SO.match(p) for p in q['pa']):
            tt = sorted(range(n), key=lambda i: (gia_tri(q['pa'][i]), i))
        else:
            k = moc.get(n, 0)
            moc[n] = k + 1
            khoi = sorted(range(n), key=lambda i: bam(f'{key}|{n}|{k // n}|{i}'))
            dich = khoi[k % n]
            khac = sorted((i for i in range(n) if i != a), key=lambda i: bam(q['id'] + q['pa'][i]))
            tt = khac[:dich] + [a] + khac[dich:]
        moi = {'ABCDEFGH'[cu]: 'ABCDEFGH'[vt] for vt, cu in enumerate(tt)}
        q['pa'] = [q['pa'][i] for i in tt]
        q['da'] = moi['ABCDEFGH'[a]]
        if q.get('lg'):
            q['lg'] = re.sub(r'((?:[Đđ]áp án|[Pp]hương án|[Ll]ựa chọn|[Cc]họn|[Ýý])\s+)([A-H])(?![\w])', lambda m: m.group(1) + moi.get(m.group(2), m.group(2)), q['lg'])


# ---------- Soát chất lượng: python3 tools/build_nh.py --soat ----------
PHU_DINH = re.compile(r'(?<!\*)\b(không|KHÔNG|chưa|sai)\b(?!\*)')


def soat(bo):
    from collections import Counter
    vt, dai, thieu, dam = Counter(), [], 0, []
    for key, qs in bo.items():
        for q in qs:
            if q['dang'] != 'essay' and not q.get('lg'):
                thieu += 1
            if q['dang'] != 'mcq':
                continue
            a = 'ABCDEFGH'.index(q['da'])
            vt[q['da']] += 1
            L = [len(re.sub(r'[*_^{}]', '', p)) for p in q['pa']]
            kh = [x for i, x in enumerate(L) if i != a]
            if L[a] > 12 and L[a] > max(kh) * 1.25:
                dai.append((q['id'], L[a], max(kh)))
            hoi = q['de'].split('\n')[-1]
            if re.search(r'(?<!\*)\bkhông\b(?!\*)[^?]*(\?|$)', hoi) and re.search(r'(nào|đâu|gì)[^?]{0,40}(?<!\*)\bkhông\b(?!\*)|(?<!\*)\bkhông (phải|đúng|thuộc|phản ánh|chính xác)\b(?!\*)', hoi):
                dam.append(q['id'])
    n = sum(vt.values())
    print('Vị trí đáp án', dict(sorted(vt.items())), '· câu nhiều lựa chọn', n)
    print('Đáp án dài hơn hẳn (trên 25%):', len(dai), [x[0] for x in dai[:12]])
    print('Chưa có lời giải:', thieu, '· “không” chưa in đậm:', len(dam), dam[:12])
    # Đủ câu cho ma trận định kì theo CV 7991 (12 nhiều lựa chọn, 2 đúng – sai, 4 trả lời ngắn, 3 tự luận)
    can = {('mcq', 'NB'): 5, ('mcq', 'TH'): 4, ('mcq', 'VD'): 3, ('tf', 'NB'): 1, ('tf', 'TH'): 1, ('short', 'NB'): 2, ('short', 'TH'): 1, ('short', 'VD'): 1, ('essay', 'TH'): 1, ('essay', 'VD'): 2}
    for key, qs in sorted(bo.items()):
        c = Counter((q['dang'], 'VD' if q['md'] == 'VDC' else q['md']) for q in qs)
        t = {f'{d} {m}': v - c[(d, m)] for (d, m), v in can.items() if c[(d, m)] < v}
        if '--du' in sys.argv:
            print(key, len(qs), 'ĐỦ' if not t else 'thiếu ' + ', '.join(f'{k}: {v}' for k, v in t.items()))


def split_file(path):
    """Một tệp có thể chứa nhiều bộ môn – lớp, mỗi phần bắt đầu bằng dòng @shard."""
    lines = open(path, encoding='utf-8').read().split('\n')
    starts = [k for k, ln in enumerate(lines) if ln.startswith('@shard')] or [0]
    head = lines[:starts[0]]
    for a, b in zip(starts, starts[1:] + [len(lines)]):
        yield head + lines[a:b], a - len(head)


def parse_file(path, totals_seen, lines=None, off=0):
    fname = os.path.relpath(path, ROOT)
    if lines is None:
        lines = open(path, encoding='utf-8').read().split('\n')
    shard, cds, tls, qs = None, [], {}, []
    i = 0
    while i < len(lines):
        ln = lines[i].rstrip()
        if not ln.strip() or ln.startswith('#'):
            i += 1; continue
        if ln.startswith('@shard'):
            _, mon, lop = ln.split()
            if mon not in SUBJ:
                raise Err(f'{fname}: môn {mon} không có trong danh mục')
            lop = int(lop)
            if not 6 <= lop <= 12:
                raise Err(f'{fname}: chỉ nhận lớp 6–12')
            cap = 'thcs' if lop <= 9 else 'thpt'
            if cap not in SUBJ[mon]['levels']:
                raise Err(f'{fname}: môn {mon} không có ở {cap}')
            shard = {'mon': mon, 'lop': lop, 'cap': cap}
        elif ln.startswith('@sgk'):
            cds.extend(sgk_topics(ln.split()[1:]))
        elif ln.startswith('@edu'):
            cds.extend(edu_topics(int(ln.split()[1])))
        elif ln.startswith('@cd'):
            p = [x.strip() for x in ln[3:].split('|')]
            cds.append({'id': p[0], 'ten': p[1], 'hk': int(p[2]) if len(p) > 2 and p[2] else 0, 'bai': [], 'yc': []})
        elif ln.startswith('@bai'):
            p = [x.strip() for x in ln[4:].split('|')]
            c = next((c for c in cds if c['id'] == p[0]), None)
            if not c:
                raise Err(f'{fname}:{i+1}: @bai cho chủ đề chưa khai báo {p[0]}')
            c['bai'].append({'id': p[1], 'ten': p[2]})
        elif ln.startswith('@yc'):
            p = [x.strip() for x in ln[3:].split('|', 1)]
            c = next((c for c in cds if c['id'] == p[0]), None)
            if not c:
                raise Err(f'{fname}:{i+1}: @yc cho chủ đề chưa khai báo {p[0]}')
            c['yc'].append({'id': f'{p[0]}.{len(c["yc"]) + 1}', 't': p[1]})
        elif ln.startswith('@hk'):
            # @hk <mã chủ đề> <1|2> … gán học kì cho chủ đề lấy từ SGK
            p = ln.split()[1:]
            for k in range(0, len(p), 2):
                c = next((c for c in cds if c['id'] == p[k]), None)
                if not c:
                    raise Err(f'{fname}:{i+1}: @hk chủ đề {p[k]} không có')
                c['hk'] = int(p[k + 1])
        elif ln.startswith('@tl'):
            p = [x.strip() for x in ln[3:].split('|')]
            if p[1] not in TLOAI:
                raise Err(f'{fname}:{i+1}: loại tư liệu {p[1]} không có')
            body = []
            i += 1
            while i < len(lines) and lines[i].strip() != '@end':
                body.append(lines[i]); i += 1
            tls[p[0]] = {'id': p[0], 'loai': p[1], 'ten': p[2], 'nd': parse_table_or_chart(body)}
            if len(p) > 3 and p[3]:
                tls[p[0]]['nguon'] = p[3]
        elif ln.startswith('Q '):
            head, lineno = ln, i + 1
            body = []
            i += 1
            while i < len(lines) and lines[i].strip():
                body.append(lines[i]); i += 1
            cdmap = {c['id']: c for c in cds}
            q = parse_q(head, body, f"{shard['mon']}-{shard['lop']}", tls, cdmap, fname, lineno)
            key = norm_sym(q['de'] + ' | ' + ' | '.join(map(str, q.get('pa', []))))
            if key in totals_seen:
                raise Err(f'{fname}:{lineno}: câu trùng với {totals_seen[key]}')
            h = hashlib.sha1(key.encode()).hexdigest()[:7]
            q['id'] = f"{shard['mon']}_{shard['lop']}_{h}"
            totals_seen[key] = q['id']
            qs.append(q)
            continue
        else:
            raise Err(f'{fname}:{i+1}: không hiểu dòng “{ln[:60]}”')
        i += 1
    if not shard:
        raise Err(f'{fname}: thiếu @shard')
    ids = [c['id'] for c in cds]
    if len(ids) != len(set(ids)):
        raise Err(f'{fname}: mã chủ đề trùng')
    return shard, cds, tls, qs


def main():
    os.makedirs(os.path.join(OUT, 'q'), exist_ok=True)
    json.dump(TAX, open(os.path.join(OUT, 'taxonomy.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    seen, index, hoclieu, errors, bo = {}, {}, [], [], {}
    parts = [(f, ls, off) for f in sorted(glob.glob(os.path.join(SRC, 'q', '*.txt'))) for ls, off in split_file(f)]
    for f, ls, off in parts:
        try:
            shard, cds, tls, qs = parse_file(f, seen, ls, off)
        except Err as e:
            errors.append(str(e) + (f' (phần bắt đầu ở dòng {off + 1})' if off else '')); continue
        key = f"{shard['mon']}-{shard['lop']}"
        if key in index:
            errors.append(f'{key}: hai tệp cùng một môn – lớp'); continue
        can_bang(key, qs)
        bo[key] = qs
        data = dict(shard, ver=TAX['ver'], cd=cds, tl=list(tls.values()), q=qs, nguon=SEED_SRC, st='ai')
        json.dump(data, open(os.path.join(OUT, 'q', key + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        by = lambda k: {v: sum(1 for q in qs if q[k] == v) for v in sorted({q[k] for q in qs})}
        cov = {c['id']: sum(1 for q in qs if q['cd'] == c['id']) for c in cds}
        index[key] = {'mon': shard['mon'], 'lop': shard['lop'], 'cap': shard['cap'], 'n': len(qs), 'nCd': len(cds), 'cdCo': sum(1 for v in cov.values() if v), 'byDang': by('dang'), 'byMd': by('md'), 'byCd': {k: v for k, v in cov.items() if v}, 'nTl': len(tls)}
        for t in tls.values():
            hoclieu.append({'id': f'tl_{key}_{t["id"]}', 'ten': t['ten'], 'loai': {'bang': 'bang', 'bieu-do': 'bieu-do', 'ban-do': 'ban-do', 'doc-hieu': 'bai-doc', 'doan-trich': 'bai-doc', 'nguon': 'tl-lich-su' if shard['mon'] == 'lich-su' else 'van-ban'}.get(t['loai'], 'van-ban'), 'mon': shard['mon'], 'lop': shard['lop'], 'cap': shard['cap'], 'bs': 'chung', 'muc': ['day-moi', 'luyen-tap', 'kiem-tra'], 'tl': {'shard': key, 'id': t['id']}, 'nguon': dict(SEED_SRC, ten='Lesson 360° – tư liệu biên soạn để luyện kĩ năng' + (f' ({t["nguon"]})' if t.get('nguon') else '')), 'st': 'ai'})
    # Sách giáo khoa đọc trực tuyến (đường dẫn công khai của NXB Giáo dục Việt Nam).
    for b in SGK.values():
        lop = b['grade']
        if not 6 <= lop <= 12:
            continue
        hoclieu.append({'id': f'sgk_{b["id"]}', 'ten': b['title'] + ' (Bộ SGK thống nhất – đọc trực tuyến)', 'loai': 'sgk', 'mon': b['subject'], 'lop': lop, 'cap': 'thcs' if lop <= 9 else 'thpt', 'bs': 'kntt', 'muc': ['day-moi', 'tu-hoc', 'on-tap'], 'url': b['reader'], 'nguon': {'loai': 'cong-khai', 'ten': 'Nhà xuất bản Giáo dục Việt Nam – trang tập huấn taphuan.nxbgd.vn', 'url': b['reader'], 'tacGia': 'NXB Giáo dục Việt Nam', 'luc': TODAY, 'phep': 'doc-truc-tuyen', 'pham': ['day-hoc', 'chi-xem'], 'xm': 'da', 'ghiChu': 'Chỉ liên kết tới trang đọc của nhà xuất bản; không sao chép nội dung sách.'}, 'st': 'duyet'})
    json.dump({'ver': TAX['ver'], 'items': hoclieu}, open(os.path.join(OUT, 'hoclieu.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    tot = sum(v['n'] for v in index.values())
    json.dump({'ver': TAX['ver'], 'built': datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), 'shards': index, 'n': tot, 'nHocLieu': len(hoclieu)}, open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    if errors:
        print('\n'.join('LỖI ' + e for e in errors))
    print(f'{len(index)} bộ môn – lớp, {tot} câu hỏi, {len(hoclieu)} học liệu')
    if '--soat' in sys.argv:
        soat(bo)
    sys.exit(1 if errors else 0)


if __name__ == '__main__':
    main()
