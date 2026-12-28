# Kiểm thử luật bảo mật nhánh l360/arena trên Firebase Database Emulator.
# Chạy: cd tests/rules && firebase emulators:exec --only database --project demo-l360 "python3 rules_arena_test.py"
# Máy chủ giả lập đang chạy sẵn ở cổng khác: DBP=9200 python3 tests/rules/rules_arena_test.py
# Kiểm thử dùng một kho riêng (ns=luat-arena) và tự nạp luật trong kho mã, nên không đụng dữ liệu đang thử của người khác.
import json, base64, time, urllib.request, urllib.error, sys, os
B = "http://127.0.0.1:" + os.environ.get("DBP", "9000"); NS = "luat-arena"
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
LUAT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../firebase/database.rules.json")
urllib.request.urlopen(urllib.request.Request(f"{B}/.settings/rules.json?ns={NS}", data=open(LUAT, "rb").read(), method="PUT", headers={"Authorization": "Bearer owner"})).read()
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
expect("Lớp: giữ tên mà không vào phòng", False, "PUT", s6 + "claims/S01", "h1", "h1")
expect("Lớp: nhận tên và vào phòng cùng lúc", True, "PATCH", s6, "h1", {"claims/S01": "h1", "p/h1": P("An", sid="S01")})
expect("Lớp: một máy nhận thêm tên thứ hai", False, "PATCH", s6, "h1", {"claims/S02": "h1", "p/h1": P("Bình", sid="S02")})
expect("Lớp: nhận tên này nhưng ghi mã khác", False, "PATCH", s6, "h2", {"claims/S02": "h2", "p/h2": P("An", sid="S01")})
expect("Lớp: máy khác giành tên đã có", False, "PATCH", s6, "h2", {"claims/S01": "h2", "p/h2": P("An", sid="S01")})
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

# ---- Xu, kho đồ (tài khoản Google: "k1"; ẩn danh: "h1")
aw = "arena/s/200001/aw/"
expect("GV thưởng xu", True, "PUT", aw + "k1", "g", 120)
expect("GV thưởng quá 300", False, "PUT", aw + "k1", "g", 999)
expect("GV khác thưởng", False, "PUT", aw + "k1", "g2", 100)
expect("HS tự thưởng", False, "PUT", aw + "k1", "k1", 300)
expect("Tự đặt số xu", False, "PUT", "arena/w/k1", "k1", {"c": 9999, "last": "200001"})
expect("Nhận sai số xu", False, "PATCH", "arena", "k1", {"w/k1": {"c": 500, "last": "200001"}, "cl/k1/200001": True})
expect("Nhận xu không ghi đã nhận", False, "PUT", "arena/w/k1", "k1", {"c": 120, "last": "200001"})
expect("Nhận đúng xu", True, "PATCH", "arena", "k1", {"w/k1": {"c": 120, "last": "200001"}, "cl/k1/200001": True})
expect("Nhận lần hai", False, "PATCH", "arena", "k1", {"w/k1": {"c": 240, "last": "200001"}, "cl/k1/200001": True})
expect("Nhận phiên không có thưởng", False, "PATCH", "arena", "k1", {"w/k1": {"c": 120, "last": "100001"}, "cl/k1/100001": True})
expect("Lấy đồ không trả xu", False, "PUT", "arena/own/k1/b_mu5", "k1", True)
expect("Mua giá rẻ hơn", False, "PATCH", "arena", "k1", {"w/k1": {"c": 119, "last": "b_mu5"}, "own/k1/b_mu5": True})
expect("Mua đúng giá", True, "PATCH", "arena", "k1", {"w/k1": {"c": 20, "last": "b_mu5"}, "own/k1/b_mu5": True})
expect("Mua lại món đã có", False, "PATCH", "arena", "k1", {"w/k1": {"c": -80, "last": "b_mu5"}, "own/k1/b_mu5": True})
expect("Mua khi thiếu xu", False, "PATCH", "arena", "k1", {"w/k1": {"c": -30, "last": "a_mu3"}, "own/k1/a_mu3": True})
expect("Kèm món khác khi mua", False, "PATCH", "arena", "k1", {"own/k1/e_ao11": True, "w/k1": {"c": 20, "last": "b_mu5"}})
expect("Bậc giá lạ", False, "PATCH", "arena", "k1", {"w/k1": {"c": 20, "last": "z_mu9"}, "own/k1/z_mu9": True})
expect("Xoá ví", False, "DELETE", "arena/w/k1", "k1")
expect("Xem ví bạn khác", False, "GET", "arena/w/k1", "k2")
expect("Xem ví mình", True, "GET", "arena/w/k1", "k1")
expect("Ẩn danh lưu nhân vật", False, "PUT", "arena/look/h1", "h1", "@102")
expect("Google lưu nhân vật", True, "PUT", "arena/look/k1", "k1", "@1021004100000")
expect("Nhân vật sai dạng", False, "PUT", "arena/look/k1", "k1", "<img>")
# ---- Vật phẩm trong trận
_req("PUT", "l360/arena/s/300001", "owner", {"meta": meta(), "q": Q, "key": K, "p": {"h1": {"name": "An", "try": 1}}})
s9 = "arena/s/300001/"
expect("Dùng vật phẩm", True, "PUT", s9 + "pw/h1/1/0", "h1", "x2")
expect("Đổi vật phẩm đã dùng", False, "PUT", s9 + "pw/h1/1/0", "h1", "lua")
expect("Vật phẩm lạ", False, "PUT", s9 + "pw/h1/1/1", "h1", "x99")
expect("Dùng cho bạn khác", False, "PUT", s9 + "pw/h1/1/1", "h2", "x2")
expect("Trả lời", True, "PUT", s9 + "ans/h1/1/1", "h1", A("1"))
expect("Dùng sau khi đã trả lời", False, "PUT", s9 + "pw/h1/1/1", "h1", "x2")
expect("Thả icon", True, "PUT", s9 + "em/h1", "h1", {"k": "tim", "t": TS})
expect("Thả dồn dập", False, "PUT", s9 + "em/h1", "h1", {"k": "tim", "t": TS})
expect("Icon lạ", False, "PUT", s9 + "em/h2", "h2", {"k": "<b>", "t": TS})
expect("Thả icon khi chưa vào phòng", False, "PUT", s9 + "em/h3", "h3", {"k": "tim", "t": TS})
# ---- Thư viện chung
L = {"uid": "g", "title": "Bộ chung", "n": 2}
expect("GV chia sẻ bộ", True, "PATCH", "arena", "g", {"lib/x1": L, "libq/x1": [{"q": "a"}]})
expect("GV khác xem", True, "GET", "arena/lib", "g2")
expect("GV khác xem câu", True, "GET", "arena/libq/x1", "g2")
expect("HS xem thư viện", False, "GET", "arena/lib", "h1")
expect("HS Google xem câu", False, "GET", "arena/libq/x1", "k1")
expect("GV khác sửa bộ chung", False, "PATCH", "arena", "g2", {"lib/x1/title": "đổi"})
expect("GV khác sửa câu", False, "PUT", "arena/libq/x1", "g2", [{"q": "b"}])
expect("GV mạo danh", False, "PATCH", "arena", "g2", {"lib/x2": L, "libq/x2": [{"q": "a"}]})
expect("GV gỡ bộ của mình", True, "PATCH", "arena", "g", {"lib/x1": None, "libq/x1": None})
# Đếm suất kết nối thường trực của học sinh
NOW = {".sv": "timestamp"}
expect("HS ghi suất của mình", True, "PUT", "net/h1", "h1", NOW)
expect("HS ghi suất của bạn", False, "PUT", "net/h2", "h1", NOW)
expect("HS ghi số tuỳ ý", False, "PUT", "net/h1", "h1", 5)
expect("HS đếm suất", True, "GET", "net", "h2")
expect("HS trả suất", True, "DELETE", "net/h1", "h1")
# ---- Chặn ghi bừa (L02): phiên không tồn tại, dữ liệu quá dài, sai kiểu
to = "x" * 200000
expect("Báo có mặt ở phiên không tồn tại", False, "PUT", "arena/s/999999/on/h1", "h1", {"d": 1, "t": TS})
expect("Vào phiên không tồn tại", False, "PUT", "arena/s/999999/p/h1", "h1", P())
expect("Ghi vi phạm ở phiên không tồn tại", False, "PUT", "arena/s/999999/viol/h1/a", "h1", {"k": "tab", "t": TS})
expect("Nộp bài ở phiên không tồn tại", False, "PUT", "arena/s/999999/done/h1/1", "h1", TS)
_req("PUT", "l360/arena/s/300002", "owner", {"meta": meta(tries=0, cfg={"khu": "tinh"}), "q": {"0": {"q": "a", "type": "mcq"}, "1": {"q": "b", "type": "essay"}, "2": {"q": "c", "type": "mcq"}}, "key": K, "p": {"h1": {"name": "An", "try": 1}}})
sa = "arena/s/300002/"
expect("Có mặt khi chưa vào phòng", False, "PUT", sa + "on/h9", "h9", {"d": 1, "t": TS})
expect("Có mặt", True, "PUT", sa + "on/h1", "h1", {"d": 1, "h": 1, "t": TS})
expect("Có mặt kèm điểm chơi (máy cũ)", True, "PUT", sa + "on/h1/g", "h1", {"s": 12, "p": 300})
expect("Có mặt kèm dữ liệu lạ", False, "PUT", sa + "on/h1", "h1", {"d": 1, "t": TS, "x": to})
expect("Có mặt là chuỗi dài", False, "PUT", sa + "on/h1", "h1", to)
expect("Thả dây", True, "PUT", sa + "on/h1/day", "h1", TS)
expect("Thả dây giờ giả", False, "PUT", sa + "on/h1/day", "h1", now + 999999)
expect("Rời phòng", True, "DELETE", sa + "on/h1", "h1")
expect("Câu trắc nghiệm gửi chữ dài", False, "PUT", sa + "ans/h1/1/0", "h1", A(to[:500]))
expect("Câu tự luận gửi 5.000 chữ", True, "PUT", sa + "ans/h1/1/1", "h1", A(to[:5000]))
expect("Câu tự luận gửi quá dài", False, "PUT", sa + "ans/h1/1/1", "h1", A(to[:7000]))
expect("Tinh thông: lần làm lại thứ hai của câu 0 (ô 0 + 3·1)", True, "PUT", sa + "ans/h1/1/3", "h1", A("1"))
expect("Tinh thông: ô quá số", False, "PUT", sa + "ans/h1/1/1003", "h1", A("1"))
expect("Vi phạm kèm trường lạ", False, "PUT", sa + "viol/h1/b", "h1", {"k": "tab", "t": TS, "x": "y"})
expect("Nhân vật mới", True, "PUT", sa + "p/h1/av", "h1", "~a1B2c3")
expect("Nhân vật chứa mã HTML", False, "PUT", sa + "p/h1/av", "h1", "<img src=x>")
expect("Google lưu nhân vật mới", True, "PUT", "arena/look/k1", "k1", "~a1b2c3d4")
expect("Bạn ngoài phòng đọc bảng xếp hạng", False, "GET", sa + "lb", "h9")
expect("Bạn trong phòng đọc bảng xếp hạng", True, "GET", sa + "lb", "h1")
# ---- Sân chơi
expect("Sân chơi: em ghi phiếu của mình", True, "PUT", sa + "san/hs/h1/3_lenh", "h1", "suon")
expect("Sân chơi: em ghi số", True, "PUT", sa + "san/hs/h1/3_trong", "h1", 0.86)
expect("Sân chơi: ghi thay bạn", False, "PUT", sa + "san/hs/h2/3_lenh", "h1", "suon")
expect("Sân chơi: ghi chữ dài", False, "PUT", sa + "san/hs/h1/3_lenh", "h1", to[:300])
expect("Sân chơi: ghi cả cục", False, "PUT", sa + "san/hs/h1/x", "h1", {"a": 1})
expect("Sân chơi: chưa vào phòng", False, "PUT", sa + "san/hs/h9/1", "h9", 1)
expect("Sân chơi: em sửa phần chung", False, "PUT", sa + "san/gv/o1", "h1", 2)
expect("Sân chơi: giáo viên ghi phần chung", True, "PUT", sa + "san/gv/o1", "g", {"doi": 2})
expect("Sân chơi: cả phòng đọc phần chung", True, "GET", sa + "san/gv", "h1")
expect("Sân chơi: đọc phiếu của bạn", False, "GET", sa + "san/hs/h1", "h9")
print("KẾT QUẢ:", total - fails, "/", total)
sys.exit(1 if fails else 0)
