#!/usr/bin/env python3
"""Kiểm thử tấn công luật Firebase: khách ẩn danh, tài khoản chưa duyệt, học sinh gửi dữ liệu ngoài giao diện.
Chạy với Firebase Emulator đang mở (nạp firebase/database.rules.json):
  DBP=9000 python3 tests/rules/rules_tancong_test.py            → tất cả
  DBP=9000 python3 tests/rules/rules_tancong_test.py chung      → bản nháp, hồ sơ, danh sách quản trị, thư viện
  DBP=9000 python3 tests/rules/rules_tancong_test.py rooms      → phòng học
  DBP=9000 python3 tests/rules/rules_tancong_test.py arena      → 360° Arena
Dùng một kho riêng (ns=luat-tancong) và tự nạp luật trong kho mã, nên không đụng dữ liệu đang thử của người khác."""
import json, base64, os, sys, time, urllib.request, urllib.error

B = "http://127.0.0.1:" + os.environ.get("DBP", "9000")
NS = "luat-tancong"
TS = {".sv": "timestamp"}
CHON = sys.argv[1:] or ["chung", "rooms", "arena"]


def tok(uid, prov, email=None, xm=True):
    e = lambda o: base64.urlsafe_b64encode(json.dumps(o).encode()).rstrip(b"=").decode()
    now = int(time.time())
    p = {"iss": "https://securetoken.google.com/demo-l360", "aud": "demo-l360", "iat": now, "exp": now + 3600, "auth_time": now, "sub": uid, "user_id": uid,
         "firebase": {"sign_in_provider": prov, "identities": {}}}
    if email: p.update(email=email, email_verified=xm)
    return e({"alg": "none", "typ": "JWT"}) + "." + e(p) + "."


# uid → (nhà cung cấp đăng nhập, email)
AI = {"qa-gv": ("password", "gv@fpt.edu.vn"), "qa-gv2": ("password", "gv2@fpt.edu.vn"), "qa-ad": ("password", "ad@fpt.edu.vn"), "qa-la": ("password", "la@gmail.com"),
      "qa-moi": ("password", "moi@fpt.edu.vn")}


def req(m, path, uid, body=None):
    kh = uid == "owner"
    prov, em = AI.get(uid, ("anonymous", None))
    url = f"{B}/l360/{path}.json?ns={NS}" + ("" if kh or uid is None else "&auth=" + tok(uid, prov, em))
    r = urllib.request.Request(url, data=None if body is None else json.dumps(body).encode(), method=m, headers={"Authorization": "Bearer owner"} if kh else {})
    try:
        with urllib.request.urlopen(r) as x: return x.status, json.loads(x.read() or b"null")
    except urllib.error.HTTPError as e: return e.code, e.read().decode()[:160]


LUAT = os.environ.get("LUAT") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../firebase/database.rules.json")
urllib.request.urlopen(urllib.request.Request(f"{B}/.settings/rules.json?ns={NS}", data=open(LUAT, "rb").read(), method="PUT", headers={"Authorization": "Bearer owner"})).read()
urllib.request.urlopen(urllib.request.Request(f"{B}/.json?ns={NS}", method="DELETE", headers={"Authorization": "Bearer owner"})).read()
tong = hong = 0
def th(ten, mong, m, path, uid, body=None):
    global tong, hong
    st, _ = req(m, path, uid, body)
    ok = (st == 200) == mong
    tong += 1; hong += not ok
    if not ok or os.environ.get("CHITIET"): print(("ĐẠT  " if ok else "HỎNG ") + ten, "→", "cho phép" if st == 200 else f"từ chối {st}")


def dat(path, body): assert req("PUT", path, "owner", body)[0] == 200, path
def xoa(*ps):
    for p in ps: req("DELETE", p, "owner")


GV = {"name": "Giáo viên", "acc": "GV", "subjects": ["lich-su"]}
for x in ("qa-gv", "qa-gv2", "qa-ad"): dat("teachers/" + x, GV)
dat("admins/qa-ad", True)
LON = "z" * 3000000

if "chung" in CHON:
    BAI = {"title": "Bài thử", "steps": [{"id": "s1", "type": "slide", "title": "x"}], "meta": {"updatedAt": 1, "rev": "a"}}
    th("khách ẩn danh ghi bản nháp", False, "PUT", "drafts/qa-an/x", "qa-an", BAI)
    th("gmail chưa duyệt ghi 3 MB vào bản nháp", False, "PUT", "drafts/qa-la/x", "qa-la", {"title": "x", "v": LON})
    th("email trường chưa duyệt ghi bản nháp", False, "PUT", "drafts/qa-moi/x", "qa-moi", BAI)
    th("giáo viên ghi bản nháp của mình", True, "PUT", "drafts/qa-gv/b1", "qa-gv", BAI)
    th("giáo viên ghi bản nháp không có tên bài", False, "PUT", "drafts/qa-gv/b2", "qa-gv", {"v": LON})
    th("giáo viên ghi vào kho của người khác", False, "PUT", "drafts/qa-gv2/b1", "qa-gv", BAI)
    th("giáo viên đọc kho của người khác", False, "GET", "drafts/qa-gv", "qa-gv2")
    th("quản trị cũng không đọc bản nháp của giáo viên", False, "GET", "drafts/qa-gv", "qa-ad")
    th("ghi bài và mục lục cùng lúc", True, "PATCH", "", "qa-gv", {"drafts/qa-gv/b1": BAI, "mine/qa-gv/bai/b1": {"r": "a-1", "t": TS}})
    th("xoá bài kèm dấu đã xoá", True, "PATCH", "", "qa-gv", {"drafts/qa-gv/b1": None, "mine/qa-gv/bai/b1": {"r": "", "x": 1, "t": TS}})
    th("mục lục có trường lạ", False, "PUT", "mine/qa-gv/bai/b1", "qa-gv", {"r": "a", "t": 1, "rac": LON})
    th("báo bài đang mở", True, "PUT", "mine/qa-gv/mo/b1/tab12345", "qa-gv", {"m": "Chrome trên Windows", "t": TS})
    th("người khác xem bài mình đang mở", False, "GET", "mine/qa-gv/mo", "qa-gv2")
    th("khách đọc danh sách quản trị", False, "GET", "admins", "qa-an")
    th("gmail chưa duyệt đọc danh sách quản trị", False, "GET", "admins", "qa-la")
    th("khách đọc danh sách tổ trưởng", False, "GET", "leaders", "qa-an")
    th("giáo viên đọc danh sách quản trị", True, "GET", "admins", "qa-gv")
    th("giáo viên đọc danh sách tổ trưởng", True, "GET", "leaders", "qa-gv")
    for n in ("teachers", "classes", "sessions", "secret", "lib/meta", "nh/q/truong", "rooms", "arena/s", "requests", "drafts", "priv"):
        th("khách đọc " + n, False, "GET", n, "qa-an"); th("gmail chưa duyệt đọc " + n, False, "GET", n, "qa-la"); th("chưa đăng nhập đọc " + n, False, "GET", n, None)
    th("tự nhận là giáo viên", False, "PUT", "teachers/qa-la", "qa-la", GV)
    th("tự nhận là quản trị", False, "PUT", "admins/qa-la", "qa-la", True)
    th("giáo viên tự lên quản trị", False, "PUT", "admins/qa-gv", "qa-gv", True)
    th("gmail gửi yêu cầu cấp quyền", False, "PUT", "requests/qa-la", "qa-la", {"name": "Kẻ lạ", "status": "pending"})
    YC = {"name": "Cô Mới", "acc": "MoiC", "email": "moi@fpt.edu.vn", "subjects": ["lich-su", "dia-li"], "t": TS, "status": "pending", "at": 1}
    th("email trường gửi yêu cầu cấp quyền", True, "PUT", "requests/qa-moi", "qa-moi", YC)
    th("yêu cầu kèm 3 MB rác", False, "PUT", "requests/qa-moi", "qa-moi", dict(YC, rac=LON))
    th("yêu cầu kèm danh sách môn khổng lồ", False, "PUT", "requests/qa-moi", "qa-moi", dict(YC, subjects=["x" * 5000]))
    th("tự duyệt yêu cầu của mình", False, "PUT", "requests/qa-moi", "qa-moi", dict(YC, status="ok"))
    th("quản trị duyệt giáo viên", True, "PUT", "teachers/qa-moi", "qa-ad", {"acc": "MoiC", "name": "Cô Mới", "email": "moi@fpt.edu.vn", "subjects": ["lich-su"], "t": TS, "approvedBy": "qa-ad", "approvedAt": 1})
    th("giáo viên sửa hồ sơ của mình", True, "PATCH", "teachers/qa-gv", "qa-gv", {"name": "Tên mới", "subjects": ["lich-su", "dia-li"]})
    th("giáo viên nhét 3 MB vào hồ sơ", False, "PATCH", "teachers/qa-gv", "qa-gv", {"rac": LON})
    th("ảnh đại diện quá lớn", False, "PATCH", "teachers/qa-gv", "qa-gv", {"avatar": "a" * 50000})
    th("đăng bài lên thư viện trường", True, "PUT", "lib/pack/qa-tv1", "qa-gv", dict(BAI, meta={"authorUid": "qa-gv"}))
    th("đăng gói không phải bài học", False, "PUT", "lib/pack/qa-tv2", "qa-gv", {"rac": "x"})
    th("sửa bài của người khác trên thư viện", False, "PUT", "lib/pack/qa-tv1", "qa-gv2", dict(BAI, meta={"authorUid": "qa-gv2"}))
    th("khách ghi thư viện", False, "PUT", "lib/pack/qa-tv3", "qa-an", BAI)
    th("khách giữ suất kết nối bằng giờ máy chủ", True, "PUT", "net/qa-an", "qa-an", TS)
    th("khách ghi rác vào nhánh kết nối", False, "PUT", "net/qa-an", "qa-an", "x" * 100000)
    th("khách ghi tổng kết tiết học", False, "PUT", "sessions/qa1", "qa-an", {"teacherUid": "qa-an"})
    xoa("drafts/qa-gv", "mine/qa-gv", "lib/pack/qa-tv1", "net/qa-an", "requests/qa-moi", "teachers/qa-moi")

if "rooms" in CHON:
    R = "QATC2"
    xoa("rooms/" + R, "priv/" + R, "rooms/QATC1")
    U, V = "qa-hs1", "qa-hs2"
    th("ghi roster của phòng không có thật", False, "PUT", "rooms/QATC1/roster/S01", U, {"uid": U, "name": "An", "group": "g1"})
    th("ghi 3 MB vào phòng không có thật", False, "PUT", "rooms/QATC1/roster/S02", U, {"uid": U, "rac": LON})
    th("khách mở phòng", False, "PUT", "rooms/QATC1/meta", U, {"title": "x", "teacherUid": U})
    dat("rooms/" + R, {"meta": {"title": "x", "teacherUid": "qa-gv", "status": "open", "classId": "2026-2027/10a2", "classSize": 3, "maMax": "S03"},
                       "roster": {f"S0{i}": {"name": f"Tên {i}"} for i in (1, 2, 3)}, "state": {"step": 1, "phase": "open", "q": 1, "k": "s1_1"}})
    dat("priv/" + R, {"pack": {"steps": [{"answer": 2}]}})
    th("học sinh đọc gói có đáp án", False, "GET", "priv/" + R, U)
    # Vào lớp: ghi dòng của mình và mã của máy trong cùng một lệnh
    vao = lambda ma, uid, **k: {f"roster/{ma}": dict({"uid": uid, "group": "g1", "t": TS}, **k), f"uids/{uid}": ma}
    th("học sinh nhận mã S01", True, "PATCH", "rooms/" + R, U, vao("S01", U, name="Tên 1"))
    th("một máy nhận thêm mã S02", False, "PUT", f"rooms/{R}/roster/S02", U, {"uid": U, "name": "Tên 2", "group": "g1", "t": TS})
    th("một máy đổi sang S02 mà vẫn giữ S01", False, "PATCH", "rooms/" + R, U, vao("S02", U, name="Tên 2"))
    th("tạo mã S99 ngoài danh sách", False, "PATCH", "rooms/" + R, V, vao("S99", V))
    th("mã học sinh chứa HTML", False, "PATCH", "rooms/" + R, V, vao("S9<img src=x>", V))
    th("mã học sinh lạ", False, "PATCH", "rooms/" + R, V, vao("GV1", V))
    th("nhét 500 KB vào dòng của mình", False, "PUT", f"rooms/{R}/roster/S01", U, {"uid": U, "name": "Tên 1", "group": "g1", "anh": "q" * 500000})
    th("tên nhóm chứa HTML", False, "PUT", f"rooms/{R}/roster/S01/group", U, "<b>g1</b>")
    th("tự đổi tên trong lớp có danh sách", False, "PUT", f"rooms/{R}/roster/S01/name", U, "Tên khác")
    th("chiếm mã của bạn", False, "PATCH", "rooms/" + R, V, vao("S01", V, name="Tên 1"))
    th("nộp hộ bạn", False, "PUT", f"rooms/{R}/subs/s1_1/S02", U, {"v": 0, "t": TS})
    dat(f"rooms/{R}/pub/answers/s1_0", {"a": 2})
    th("sửa bài câu đã công bố khi câu khác đang mở", False, "PUT", f"rooms/{R}/subs/s1_0/S01", U, {"v": 2, "t": TS})
    th("nộp bài 2 MB", False, "PUT", f"rooms/{R}/subs/s1_1/S01", U, {"v": LON[:2000000], "t": TS})
    th("nộp bài câu đang mở", True, "PUT", f"rooms/{R}/subs/s1_1/S01", U, {"v": 1, "t": TS})
    th("bài viết kèm mức tự đánh giá là mã HTML dài", False, "PUT", f"rooms/{R}/subs/s1_1/S01", U, {"v": {"text": "x", "level": "<img src=x onerror=alert(1)>" * 200}, "t": TS})
    th("bài nộp có trường lạ", False, "PUT", f"rooms/{R}/subs/s1_1/S01", U, {"v": 1, "t": TS, "diem": 10})
    th("số tiền đấu giá là chữ", False, "PUT", f"rooms/{R}/gsubs/s1_1/g1", U, {"v": {"item": 0, "amount": "<img src=x>"}, "by": "S01", "t": TS})
    th("đổi trạng thái phòng", False, "PATCH", f"rooms/{R}/state", U, {"step": 5})
    th("đọc bài của cả lớp", False, "GET", f"rooms/{R}/subs/s1_0", U)
    th("đọc dấu rời trang của cả lớp", False, "GET", f"rooms/{R}/focus", U)
    th("ghi rác 1 MB vào dấu rời trang", False, "PUT", f"rooms/{R}/focus/S01", U, {"rac": "x" * 1000000})
    th("ghi rác 1 MB vào phản hồi cuối tiết", False, "PUT", f"rooms/{R}/fb/S01", U, {"rac": "x" * 1000000})
    th("ghi rác 1 MB vào nhịp có mặt", False, "PUT", f"rooms/{R}/presence/S01", U, {"rac": "x" * 1000000})
    th("ghi rác 1 MB vào bảng nhóm", False, "PUT", f"rooms/{R}/gwork/s1/g1/x", U, "x" * 1000000)
    xoa("rooms/" + R, "priv/" + R, "rooms/QATC1")

if "arena" in CHON:
    U = "qa-hs1"
    xoa("arena/s/980001", "arena/s/980002")
    th("ghi vào phiên không có thật", False, "PUT", f"arena/s/980002/on/{U}", U, {"rac": "y" * 200000})
    dat("arena/s/980001", {"meta": {"uid": "qa-gv", "title": "Thử", "mode": "toc", "kind": "live", "pace": "hs", "n": 2, "status": "run", "show": 2, "review": 0, "edit": False, "tries": 1},
                           "q": {"0": {"q": "Câu 1"}, "1": {"q": "Câu 2"}}, "key": {"0": {"k": "1"}, "1": {"k": "0"}}, "p": {U: {"name": "An", "try": 1}}})
    S = "arena/s/980001/"
    th("ghi rác 200 KB vào nhịp có mặt", False, "PUT", S + "on/" + U, U, {"rac": "y" * 200000})
    th("tên 30 kí tự", False, "PUT", S + "p/qa-hs9", "qa-hs9", {"name": "x" * 30, "try": 1, "at": TS})
    th("đọc toàn bộ đáp án", False, "GET", S + "key", U)
    th("nhét 1 MB vào nhật kí vi phạm", False, "PUT", S + f"viol/{U}/v1", U, {"k": "x" * 1000000, "t": TS})
    th("sửa bảng xếp hạng", False, "PUT", S + "lb", U, {U: 99999})
    th("tự cộng tiền rất lớn", False, "PUT", "arena/w/" + U, U, {"c": 10 ** 9, "last": "980001"})
    th("ghi rác vào tủ đồ", False, "PUT", "arena/look/" + U, U, {"rac": LON[:500000]})
    th("trả lời 1 MB", False, "PUT", S + f"ans/{U}/1/0", U, {"v": LON[:1000000], "t": TS})
    xoa("arena/s/980001", "arena/s/980002", "arena/w/" + U, "arena/look/" + U)

xoa(*["teachers/" + x for x in ("qa-gv", "qa-gv2", "qa-ad")], "admins/qa-ad")
print(f"Tấn công ({', '.join(CHON)}): {tong - hong}/{tong} đạt")
sys.exit(1 if hong else 0)
