# Kiểm thử luật bảo mật nhánh l360/nh trên Firebase Database Emulator.
# Chạy: cd tests/rules && firebase emulators:exec --only database --project demo-l360 "python3 rules_nh_test.py"
import json, base64, os, time, urllib.request, urllib.error, sys
B = "http://127.0.0.1:" + os.environ.get("DBP", "9000"); NS = "demo-l360-default-rtdb"
def tok(uid, prov="password"):
    if uid == "owner": return "owner"
    e = lambda o: base64.urlsafe_b64encode(json.dumps(o).encode()).rstrip(b"=").decode()
    now = int(time.time())
    return e({"alg": "none", "typ": "JWT"}) + "." + e({"iss": "https://securetoken.google.com/demo-l360", "aud": "demo-l360", "iat": now, "exp": now + 3600, "auth_time": now, "sub": uid, "user_id": uid, "firebase": {"sign_in_provider": prov, "identities": {}}}) + "."
def req(method, path, uid, body=None):
    url = f"{B}/{path}.json?ns={NS}" + ("" if uid == "owner" else "&auth=" + tok(uid))
    data = None if body is None else json.dumps(body).encode()
    r = urllib.request.Request(url, data=data, method=method, headers={"Authorization": "Bearer owner"} if uid == "owner" else {})
    try:
        with urllib.request.urlopen(r) as resp: return resp.status, json.loads(resp.read() or b"null")
    except urllib.error.HTTPError as e: return e.code, e.read().decode()[:120]
fails = 0
def expect(name, ok, method, path, uid, body=None):
    global fails
    st, res = req(method, "l360/" + path, uid, body)
    good = (st == 200) == ok
    if not good: fails += 1
    print(("PASS " if good else "FAIL ") + f"{name}: {st}")
# seed
seed = {"teachers": {u: {"name": u} for u in ["a", "q", "l", "g", "g2", "r"]}, "admins": {"a": True}, "leaders": {"l": True},
        "nh": {"role": {"qtdl": {"q": True}, "ro": {"r": True}}, "to": {"l": "khxh", "g": "khxh", "g2": "khtn", "r": "khxh"}, "cfg": {"monTo": {"lich-su": "khxh", "toan": "khtn"}}}}
print(req("PUT", "l360", "owner", seed)[0])
Q = lambda by, st="cho", lop=10, mon="lich-su": {"mon": mon, "lop": lop, "dang": "mcq", "md": "NB", "de": "Câu?", "by": by, "st": st}
expect("gv đóng góp kho tổ mình", True, "PUT", "nh/q/to/khxh/lich-su-10/lich-su_10_g1", "g", Q("g"))
expect("gv tự đặt 'đã duyệt'", False, "PUT", "nh/q/to/khxh/lich-su-10/lich-su_10_g2", "g", Q("g", "duyet"))
expect("gv ghi kho tổ khác", False, "PUT", "nh/q/to/khxh/lich-su-10/lich-su_10_x", "g2", Q("g2"))
expect("gv ghi kho trường", False, "PUT", "nh/q/truong/lich-su-10/lich-su_10_g3", "g", Q("g"))
expect("tổ trưởng tạo ở kho trường", True, "PUT", "nh/q/truong/lich-su-10/lich-su_10_l1", "l", Q("l"))
expect("QTDL ghi đã duyệt kho trường", True, "PUT", "nh/q/truong/lich-su-10/lich-su_10_q1", "q", Q("q", "duyet"))
expect("lớp 5 bị chặn", False, "PUT", "nh/q/to/khxh/lich-su-5/lich-su_5_g", "g", Q("g", lop=5))
expect("lệch mã môn-lớp", False, "PUT", "nh/q/to/khxh/lich-su-11/lich-su_10_g4", "g", Q("g"))
expect("chỉ xem không ghi kho tổ", False, "PUT", "nh/q/to/khxh/lich-su-10/lich-su_10_r", "r", Q("r"))
expect("chỉ xem ghi kho cá nhân", True, "PUT", "mine/r/nh/q/lich-su-10/lich-su_10_r", "r", Q("r"))
expect("kho cá nhân lớp 4 bị chặn", False, "PUT", "mine/r/nh/q/lich-su-4/lich-su_4_r", "r", Q("r", lop=4))
expect("gv khác đọc kho cá nhân", False, "GET", "mine/r", "g")
expect("QTDL tạo trong kho tổ", True, "PUT", "nh/q/to/khxh/lich-su-10/lich-su_10_q2", "q", Q("q"))
expect("gv sửa câu của người khác", False, "PATCH", "nh/q/to/khxh/lich-su-10/lich-su_10_q2", "g", {"de": "sửa"})
expect("tổ trưởng sửa câu trong tổ (giữ tác giả)", True, "PATCH", "nh/q/to/khxh/lich-su-10/lich-su_10_g1", "l", {"de": "sửa"})
expect("tổ trưởng đổi tác giả", False, "PATCH", "nh/q/to/khxh/lich-su-10/lich-su_10_g1", "l", {"by": "l"})
expect("gv xoá câu của mình", True, "DELETE", "nh/q/to/khxh/lich-su-10/lich-su_10_g1", "g")
ST = lambda by, mon="lich-su", s="duyet": {"s": s, "by": by, "at": int(time.time() * 1000), "mon": mon, "note": ""}
expect("gv duyệt câu", False, "PUT", "nh/st/lich-su_10_abc", "g", ST("g"))
expect("tổ trưởng duyệt câu môn của tổ", True, "PUT", "nh/st/lich-su_10_abc", "l", ST("l"))
expect("tổ trưởng duyệt môn tổ khác", False, "PUT", "nh/st/toan_10_abc", "l", ST("l", "toan"))
expect("khai môn sai so với mã câu", False, "PUT", "nh/st/toan_10_abd", "l", ST("l", "lich-su"))
expect("QTDL duyệt mọi môn", True, "PUT", "nh/st/toan_10_abc", "q", ST("q", "toan"))
expect("ghi trạng thái mạo danh", False, "PUT", "nh/st/lich-su_10_abe", "l", ST("q"))
expect("lịch sử duyệt: thêm", True, "PUT", "nh/rv/lich-su_10_abc/k1", "l", ST("l"))
expect("lịch sử duyệt: sửa bị chặn", False, "PUT", "nh/rv/lich-su_10_abc/k1", "l", ST("l", s="ngung"))
LOG = lambda by: {"a": "q.create", "t": "x", "d": "", "by": by, "at": int(time.time() * 1000)}
expect("nhật ký: gv ghi của mình", True, "PUT", "nh/log/k1", "g", LOG("g"))
expect("nhật ký: ghi đè bị chặn", False, "PUT", "nh/log/k1", "q", LOG("q"))
expect("nhật ký: mạo danh", False, "PUT", "nh/log/k2", "g", LOG("q"))
expect("nhật ký: gv đọc bị chặn", False, "GET", "nh/log", "g")
expect("nhật ký: QTDL đọc", True, "GET", "nh/log", "q")
expect("gv tự cấp vai trò QTDL", False, "PUT", "nh/role/qtdl/g", "g", True)
expect("QTDL cấp vai trò QTDL", False, "PUT", "nh/role/qtdl/g", "q", True)
expect("Admin cấp vai trò QTDL", True, "PUT", "nh/role/qtdl/g9", "a", True)
expect("gv tự gán tổ", False, "PUT", "nh/to/g", "g", "khtn")
expect("QTDL gán tổ", True, "PUT", "nh/to/g", "q", "khxh")
expect("tổ không hợp lệ", False, "PUT", "nh/to/g", "q", "abc")
D = lambda id, by, **k: dict({"id": id, "by": by, "ten": "Đề", "lop": 10, "mon": "lich-su"}, **k)
expect("gv lưu đề kho trường", False, "PUT", "nh/de/truong/de_1", "g", D("de_1", "g"))
expect("tổ trưởng lưu đề kho trường", True, "PUT", "nh/de/truong/de_1", "l", D("de_1", "l"))
expect("gv lưu đề kho tổ", True, "PUT", "nh/de/to/khxh/de_2", "g", D("de_2", "g", st="cho"))
expect("tổ trưởng duyệt đề của gv (giữ tác giả)", True, "PUT", "nh/de/to/khxh/de_2", "l", D("de_2", "g", st="duyet"))
expect("đề lớp 3 bị chặn", False, "PUT", "nh/de/to/khxh/de_3", "g", D("de_3", "g", lop=3))
expect("gv tổ khác đọc kho tổ", False, "GET", "nh/de/to/khxh", "g2")
expect("gv trong tổ đọc kho tổ", True, "GET", "nh/de/to/khxh", "g")
expect("tổ trưởng lưu học liệu", True, "PUT", "nh/hl/truong/hl_1", "l", D("hl_1", "l"))
expect("tác giả tải tệp học liệu", True, "PUT", "nh/hlf/truong/hl_1/0", "l", "QUJD")
expect("người khác ghi tệp học liệu", False, "PUT", "nh/hlf/truong/hl_1/1", "q2" if False else "g", "QUJD")
expect("chưa đăng nhập đọc kho trường", False, "GET", "nh/q/truong", "anon-x", None)
expect("ẩn danh đọc kho trường", False, "GET", "nh/st", "zzz")
print("FAILS", fails)
