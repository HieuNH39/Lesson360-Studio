# Kiểm thử luật bảo mật nhánh l360/arena trên Firebase Database Emulator.
# Chạy: cd tests/rules && firebase emulators:exec --only database --project demo-l360 "python3 rules_arena_test.py"
import json, base64, time, urllib.request, urllib.error, sys
B = "http://127.0.0.1:9000"; NS = "demo-l360-default-rtdb"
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
fails = total = 0
def expect(name, ok, method, path, uid, body=None):
    global fails, total
    total += 1
    st, res = req(method, "l360/" + path, uid, body)
    good = (st == 200) == ok
    if not good: fails += 1
    print(("PASS " if good else "FAIL ") + f"{name}: {st}")

TS = {".sv": "timestamp"}
now = int(time.time() * 1000)
def meta(uid="g", **k):
    m = {"uid": uid, "title": "Thử", "mode": "toc", "kind": "live", "pace": "hs", "n": 3, "status": "run", "show": 2, "review": 0, "edit": False, "tries": 1}
    m.update(k); return m
Q = {"0": {"q": "Câu 1"}, "1": {"q": "Câu 2"}, "2": {"q": "Câu 3"}}
K = {"0": {"k": "1"}, "1": {"k": "1010"}, "2": {"k": "0,2"}}
seed = {"teachers": {"g": {"name": "g"}, "g2": {"name": "g2"}}, "admins": {"a": True}, "arena": {"s": {
    "100001": {"meta": meta(), "q": Q, "key": K},
    "100002": {"meta": meta(mode="thi", show=0, edit=True), "q": Q, "key": K},
    "100003": {"meta": meta(pace="gv"), "q": Q, "key": K, "state": {"open": {"0": 1}}},
    "100004": {"meta": meta(kind="home", start=now + 3600000), "q": Q, "key": K},
    "100005": {"meta": meta(kind="home", end=now - 60000, review=2), "q": Q, "key": K, "p": {"h1": {"name": "An", "try": 1}}},
    "100006": {"meta": meta(ls={"S01": "An", "S02": "Bình"}), "q": Q, "key": K},
    "100007": {"meta": meta(status="wait"), "q": Q, "key": K},
    "100008": {"meta": meta(tries=2), "q": Q, "key": K}}}}
print(req("PUT", "l360", "owner", seed)[0])
A = lambda v: {"v": v, "t": TS}
P = lambda n="An", **k: dict({"name": n, "av": "robot", "try": 1, "at": TS}, **k)
s1 = "arena/s/100001/"
def st(uid): return uid, "anonymous"
_req = req
def req(m, path, uid, body=None):
    return _req(m, path, uid, body)
_tok = tok
def tok(uid, prov=None):
    return _tok(uid, "anonymous" if uid.startswith("h") else "password")
expect("GV lưu bộ câu hỏi của mình", True, "PUT", "arena/sets/g/b1", "g", {"title": "x"})
expect("GV khác đọc bộ câu hỏi", False, "GET", "arena/sets/g/b1", "g2")
expect("HS đọc bộ câu hỏi", False, "GET", "arena/sets/g/b1", "h1")
expect("GV tạo phiên", True, "PUT", "arena/s/200001/meta", "g", meta())
expect("mã phiên không đủ 6 số", False, "PUT", "arena/s/2001/meta", "g", meta())
expect("HS tạo phiên", False, "PUT", "arena/s/200002/meta", "h1", meta(uid="h1"))
expect("GV khác chiếm phiên", False, "PUT", s1 + "meta", "g2", meta(uid="g2"))
expect("HS chưa vào phòng đọc đề", False, "GET", s1 + "q", "h1")
expect("HS vào phòng", True, "PUT", s1 + "p/h1", "h1", P())
expect("HS vào thay bạn", False, "PUT", s1 + "p/h2", "h1", P())
expect("tên quá dài", False, "PUT", s1 + "p/h3", "h3", P("x" * 40))
expect("HS tự ghi thêm trường điểm", False, "PUT", s1 + "p/h1", "h1", P(score=999))
expect("HS nhảy lượt làm", False, "PUT", s1 + "p/h3", "h3", P(**{"try": 2}))
expect("HS đọc đề sau khi vào", True, "GET", s1 + "q", "h1")
expect("HS đọc toàn bộ đáp án", False, "GET", s1 + "key", "h1")
expect("HS đọc đáp án trước khi trả lời", False, "GET", s1 + "key/0", "h1")
expect("HS đọc cả phiên", False, "GET", "arena/s/100001", "h1")
expect("HS ghi giờ bắt đầu câu giả", False, "PUT", s1 + "st/h1/1/0", "h1", now - 999999)
expect("HS ghi giờ bắt đầu câu (giờ máy chủ)", True, "PUT", s1 + "st/h1/1/0", "h1", TS)
expect("HS trả lời", True, "PUT", s1 + "ans/h1/1/0", "h1", A("0"))
expect("HS đọc đáp án câu đã trả lời", True, "GET", s1 + "key/0", "h1")
expect("HS đổi câu trả lời sau khi biết đáp án", False, "PUT", s1 + "ans/h1/1/0", "h1", A("1"))
expect("HS xoá câu trả lời", False, "DELETE", s1 + "ans/h1/1/0", "h1")
expect("HS trả lời với giờ giả", False, "PUT", s1 + "ans/h1/1/1", "h1", {"v": "1", "t": now - 5000})
expect("HS gửi kèm 'đúng'", False, "PUT", s1 + "ans/h1/1/1", "h1", dict(A("1"), ok=True))
expect("HS trả lời thay bạn", False, "PUT", s1 + "ans/h2/1/0", "h1", A("1"))
expect("HS đọc bài của bạn", False, "GET", s1 + "ans/h1", "h2")
expect("HS sửa bảng xếp hạng", False, "PUT", s1 + "lb", "h1", {"h1": 99999})
expect("HS sửa trạng thái phiên", False, "PUT", s1 + "state", "h1", {"i": 2})
expect("HS tự chấm tự luận", False, "PUT", s1 + "gr/h1/1/2", "h1", 1)
expect("HS nộp bài", True, "PUT", s1 + "done/h1/1", "h1", TS)
expect("HS trả lời sau khi nộp", False, "PUT", s1 + "ans/h1/1/1", "h1", A("1010"))
expect("HS xoá dấu đã nộp", False, "DELETE", s1 + "done/h1/1", "h1")
expect("HS làm lại khi chỉ cho 1 lượt", False, "PATCH", s1 + "p/h1", "h1", {"try": 2})
expect("HS ghi vi phạm", True, "PUT", s1 + "viol/h1/v1", "h1", {"k": "tab", "t": TS})
expect("HS xoá vi phạm", False, "DELETE", s1 + "viol/h1/v1", "h1")
expect("HS xoá cả nhật kí", False, "DELETE", s1 + "viol/h1", "h1")
expect("GV đọc cả phiên", True, "GET", "arena/s/100001", "g")
expect("GV khác đọc phiên", False, "GET", "arena/s/100001", "g2")
s2 = "arena/s/100002/"
expect("Phòng Thi: vào", True, "PUT", s2 + "p/h1", "h1", P())
expect("Phòng Thi: trả lời", True, "PUT", s2 + "ans/h1/1/0", "h1", A("0"))
expect("Phòng Thi: sửa trước khi nộp", True, "PUT", s2 + "ans/h1/1/0", "h1", A("1"))
expect("Phòng Thi: đọc đáp án sau khi trả lời", False, "GET", s2 + "key/0", "h1")
expect("Phòng Thi: GV khoá bài", True, "PUT", s2 + "ctl/h1/lock", "g", True)
expect("Phòng Thi: trả lời khi bị khoá", False, "PUT", s2 + "ans/h1/1/1", "h1", A("1"))
expect("Phòng Thi: HS tự mở khoá", False, "PUT", s2 + "ctl/h1/lock", "h1", False)
expect("Phòng Thi: GV kết thúc, cho xem đáp án", True, "PATCH", s2 + "meta", "g", {"status": "end", "review": 2})
expect("Phòng Thi: HS xem đáp án khi được phép", True, "GET", s2 + "key", "h1")
s3 = "arena/s/100003/"
expect("GV dẫn nhịp: vào", True, "PUT", s3 + "p/h1", "h1", P())
expect("GV dẫn nhịp: đọc cả đề", False, "GET", s3 + "q", "h1")
expect("GV dẫn nhịp: đọc câu đang mở", True, "GET", s3 + "q/0", "h1")
expect("GV dẫn nhịp: đọc câu chưa mở", False, "GET", s3 + "q/1", "h1")
expect("GV dẫn nhịp: trả lời câu chưa mở", False, "PUT", s3 + "ans/h1/1/1", "h1", A("1"))
expect("GV dẫn nhịp: trả lời câu đang mở", True, "PUT", s3 + "ans/h1/1/0", "h1", A("1"))
expect("GV dẫn nhịp: đọc đáp án trước khi GV công bố", False, "GET", s3 + "key/0", "h1")
expect("GV công bố", True, "PUT", s3 + "state/open/0", "g", 2)
expect("GV dẫn nhịp: đọc đáp án sau khi công bố", True, "GET", s3 + "key/0", "h1")
expect("GV dẫn nhịp: trả lời muộn sau công bố", False, "PUT", s3 + "ans/h2/1/0", "h2", A("1"))
s4 = "arena/s/100004/"
expect("Bài về nhà: vào trước giờ", True, "PUT", s4 + "p/h1", "h1", P())
expect("Bài về nhà: đọc đề trước giờ", False, "GET", s4 + "q", "h1")
s5 = "arena/s/100005/"
expect("Hết hạn: trả lời", False, "PUT", s5 + "ans/h1/1/0", "h1", A("1"))
expect("Hết hạn, cho xem đáp án: đọc", True, "GET", s5 + "key", "h1")
s6 = "arena/s/100006/"
expect("Lớp: vào khi chưa nhận tên", False, "PUT", s6 + "p/h1", "h1", P("An", sid="S01"))
expect("Lớp: nhận tên", True, "PUT", s6 + "claims/S01", "h1", "h1")
expect("Lớp: bạn khác lấy tên đã nhận", False, "PUT", s6 + "claims/S01", "h2", "h2")
expect("Lớp: nhận tên ngoài danh sách", False, "PUT", s6 + "claims/S09", "h2", "h2")
expect("Lớp: vào đúng tên", True, "PUT", s6 + "p/h1", "h1", P("An", sid="S01"))
expect("Lớp: đổi sang tên khác", False, "PUT", s6 + "p/h1", "h1", P("Bậy", sid="S01"))
s7 = "arena/s/100007/"
expect("Phòng chờ: vào", True, "PUT", s7 + "p/h1", "h1", P())
expect("Phòng chờ: đọc đề", False, "GET", s7 + "q", "h1")
expect("Phòng chờ: GV đuổi", True, "PATCH", s7, "g", {"ctl/h1/kick": True, "p/h1": None})
expect("Phòng chờ: vào lại sau khi bị đuổi", False, "PUT", s7 + "p/h1", "h1", P())
s8 = "arena/s/100008/"
expect("2 lượt: vào", True, "PUT", s8 + "p/h1", "h1", P())
expect("2 lượt: sang lượt 2 khi chưa nộp", False, "PATCH", s8 + "p/h1", "h1", {"try": 2})
expect("2 lượt: nộp", True, "PUT", s8 + "done/h1/1", "h1", TS)
expect("2 lượt: sang lượt 2", True, "PATCH", s8 + "p/h1", "h1", {"try": 2})
expect("2 lượt: trả lời ở lượt 1 cũ", False, "PUT", s8 + "ans/h1/1/0", "h1", A("1"))
expect("2 lượt: trả lời ở lượt 2", True, "PUT", s8 + "ans/h1/2/0", "h1", A("1"))
expect("GV xoá phiên", True, "DELETE", "arena/s/100008", "g")
print("KẾT QUẢ:", total - fails, "/", total)
sys.exit(1 if fails else 0)
