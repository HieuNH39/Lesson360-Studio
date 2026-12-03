#!/usr/bin/env python3
"""Sinh luật bảo mật Firebase cho phân hệ Ngân hàng & đề (nhánh l360/nh) và ghép vào firebase/database.rules.json.

Chạy lại bao nhiêu lần cũng được: nhánh "nh" được thay mới hoàn toàn, các nhánh khác giữ nguyên.
Nguyên tắc (giống NH.can trong js/core/nh.js – máy chủ là nơi kiểm tra cuối cùng):
- Kho chung hệ thống: tệp tĩnh trong mã nguồn, không ghi qua Firebase.
- Kho trường: giáo viên đọc; quản trị dữ liệu ghi mọi bản ghi; tổ trưởng tạo mới, sửa bản ghi của mình, duyệt (giữ tác giả).
- Kho tổ: giáo viên được gán vào tổ (nh/to/<uid>) đọc và đóng góp; tổ trưởng của tổ sửa mọi bản ghi của tổ; quản trị dữ liệu ghi mọi tổ.
- Kho cá nhân: chỉ chủ tài khoản (luật mine/$uid sẵn có), thêm kiểm tra lớp 6–12.
- Vai trò "Chỉ xem": không ghi vào kho dùng chung.
- Trạng thái kiểm duyệt câu hỏi (nh/st): quản trị dữ liệu, hoặc tổ trưởng của tổ phụ trách môn của câu.
- Nhật ký (nh/log), lịch sử duyệt (nh/rv): chỉ thêm mới, không sửa/xoá; người ghi phải đúng là mình.
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
RULES = ROOT / "firebase" / "database.rules.json"
TAX = json.loads((ROOT / "data-src" / "nh" / "taxonomy.json").read_text(encoding="utf-8"))
TOS = [t["id"] for t in TAX["to"]]

R = lambda p: f"root.child('l360/{p}')"
T = "(auth != null && auth.provider !== 'anonymous' && root.child('l360/teachers/' + auth.uid).exists())"
ADM = "root.child('l360/admins/' + auth.uid).val() === true"
LEAD = "root.child('l360/leaders/' + auth.uid).val() === true"
QTDL = f"({ADM} || root.child('l360/nh/role/qtdl/' + auth.uid).val() === true)"
NOT_RO = f"(root.child('l360/nh/role/ro/' + auth.uid).val() !== true || {QTDL})"
W = f"({T} && {NOT_RO})"  # được ghi vào kho dùng chung
MYTO = lambda t: f"root.child('l360/nh/to/' + auth.uid).val() === {t}"
OWN_NEW = "((!data.exists() && newData.child('by').val() === auth.uid) || (data.exists() && data.child('by').val() === auth.uid && (!newData.exists() || newData.child('by').val() === auth.uid)))"
KEEP_BY = "(data.exists() && (!newData.exists() || newData.child('by').val() === data.child('by').val()))"
GRADE = "(newData.child('lop').isNumber() && newData.child('lop').val() >= 6 && newData.child('lop').val() <= 12)"
GRADE_OPT = f"(!newData.child('lop').exists() || {GRADE})"
SHARD = "$sh.matches(/^[a-z][a-z-]*-([6-9]|1[0-2])$/)"
SHARED_ST = "(newData.child('st').val() === 'cho' || newData.child('st').val() === 'ai' || newData.child('st').val() === 'sua' || newData.child('st').val() === 'cxm' || (data.exists() && newData.child('st').val() === data.child('st').val()))"

def q_validate():
    return {
        ".validate": f"newData.hasChildren(['mon', 'lop', 'dang', 'md', 'de']) && {GRADE} && $sh === newData.child('mon').val() + '-' + newData.child('lop').val() && $id.beginsWith(newData.child('mon').val() + '_') && $id.length <= 80",
        "de": {".validate": "newData.isString() && newData.val().length <= 20000"},
        "dang": {".validate": "newData.val().matches(/^(mcq|tf|short|multi|match|fill|order|essay)$/)"},
        "md": {".validate": "newData.val().matches(/^(NB|TH|VD|VDC)$/)"},
        "st": {".validate": "newData.val().matches(/^(duyet|ai|cxm|cho|sua|tuchoi|ngung)$/)"},
    }

def doc_validate():
    return {".validate": f"newData.hasChildren(['id', 'by']) && newData.child('id').val() === $id && {GRADE_OPT} && $id.length <= 80"}

def build():
    q_truong = {
        ".read": T,
        "$sh": {
            ".validate": SHARD,
            "$id": dict(
                {".write": f"{W} && ({QTDL} || ({LEAD} && ({OWN_NEW} && (!newData.exists() || {SHARED_ST}))))"},
                **q_validate(),
            ),
        },
    }
    q_to = {
        "$to": {
            ".read": f"{T} && ({QTDL} || {LEAD} || {MYTO('$to')})",
            ".validate": "$to.matches(/^(" + "|".join(TOS) + ")$/)",
            "$sh": {
                ".validate": SHARD,
                "$id": dict(
                    {".write": f"{W} && ({QTDL} || ({MYTO('$to')} && (({LEAD} && (!data.exists() || {KEEP_BY})) || ({OWN_NEW} && (!newData.exists() || {SHARED_ST})))))"},
                    **q_validate(),
                ),
            },
        }
    }

    def docs(kind, leader_review=True):
        lead_truong = f"({LEAD} && ({OWN_NEW} || {KEEP_BY}))" if leader_review else f"({LEAD} && {OWN_NEW})"
        return {
            "truong": {".read": T, "$id": dict({".write": f"{W} && ({QTDL} || {lead_truong})"}, **doc_validate())},
            "to": {
                "$to": {
                    ".read": f"{T} && ({QTDL} || {LEAD} || {MYTO('$to')})",
                    ".validate": "$to.matches(/^(" + "|".join(TOS) + ")$/)",
                    "$id": dict({".write": f"{W} && ({QTDL} || ({MYTO('$to')} && ({OWN_NEW} || ({LEAD} && (!data.exists() || {KEEP_BY})))))"}, **doc_validate()),
                }
            },
        }

    st_rule = f"{T} && ({QTDL} || ({LEAD} && root.child('l360/nh/to/' + auth.uid).exists() && root.child('l360/nh/cfg/monTo/' + newData.child('mon').val()).val() === root.child('l360/nh/to/' + auth.uid).val()))"
    blob = {".validate": "$i.matches(/^[0-9]{1,3}$/) && newData.isString() && newData.val().length <= 700000"}
    nh = {
        "q": {"truong": q_truong, "to": q_to},
        "st": {
            ".read": T,
            "$qid": {
                ".write": f"{st_rule} && $qid.beginsWith(newData.child('mon').val() + '_')",
                ".validate": "newData.hasChildren(['s', 'by', 'at', 'mon']) && newData.child('by').val() === auth.uid && newData.child('s').val().matches(/^(duyet|ai|cxm|cho|sua|tuchoi|ngung)$/) && newData.child('at').isNumber() && (!newData.child('note').exists() || newData.child('note').val().length <= 500)",
            },
        },
        "rv": {
            ".read": T,
            "$qid": {
                "$k": {
                    ".write": f"!data.exists() && {st_rule} && $qid.beginsWith(newData.child('mon').val() + '_')",
                    ".validate": "newData.hasChildren(['s', 'by', 'at']) && newData.child('by').val() === auth.uid",
                }
            },
        },
        "log": {
            ".read": f"{T} && ({QTDL} || {LEAD})",
            ".indexOn": ["at", "by"],
            "$k": {
                ".write": f"!data.exists() && {T}",
                ".validate": "newData.hasChildren(['a', 'by', 'at']) && newData.child('by').val() === auth.uid && newData.child('a').isString() && newData.child('a').val().length <= 40 && (!newData.child('t').exists() || newData.child('t').val().length <= 200) && (!newData.child('d').exists() || newData.child('d').val().length <= 500) && newData.child('at').isNumber() && newData.child('at').val() <= now + 60000",
            },
        },
        "role": {
            ".read": T,
            "qtdl": {"$uid": {".write": f"{T} && {ADM}", ".validate": "newData.val() === true"}},
            "ro": {"$uid": {".write": f"{T} && {ADM}", ".validate": "newData.val() === true && root.child('l360/admins/' + $uid).val() !== true"}},
            "super": {"$uid": {".write": f"{T} && {ADM} && root.child('l360/admins/' + $uid).val() === true && (!root.child('l360/nh/role/super').exists() || root.child('l360/nh/role/super/' + auth.uid).val() === true)", ".validate": "newData.val() === true"}},
        },
        "to": {".read": T, "$uid": {".write": f"{T} && {QTDL}", ".validate": "newData.isString() && newData.val().matches(/^(" + "|".join(TOS) + ")$/)"}},
        "cfg": {".read": T, ".write": f"{T} && {QTDL}"},
        "mt": docs("mt"),
        "de": docs("de"),
        "ws": docs("ws"),
        "hl": docs("hl"),
        "hlf": {
            "truong": {"$id": {".read": T, ".write": f"{W} && ({QTDL} || root.child('l360/nh/hl/truong/' + $id + '/by').val() === auth.uid)", "$i": blob}},
            "to": {"$to": {"$id": {".read": f"{T} && ({QTDL} || {LEAD} || {MYTO('$to')})", ".write": f"{W} && ({QTDL} || root.child('l360/nh/hl/to/' + $to + '/' + $id + '/by').val() === auth.uid)", "$i": blob}}},
        },
        "src": {"truong": {".read": T, "$id": dict({".write": f"{T} && {QTDL}"}, **doc_validate())}},
        "imp": {".read": f"{T} && ({QTDL} || {LEAD})", "$id": {".write": f"{T} && ({QTDL} || ({LEAD} && {OWN_NEW}))"}},
    }
    mine_nh = {"q": {"$sh": {".validate": SHARD, "$id": {".validate": f"{GRADE} && $sh === newData.child('mon').val() + '-' + newData.child('lop').val()"}}}}
    for k in ("mt", "de", "ws", "hl"):
        mine_nh[k] = {"$id": {".validate": GRADE_OPT}}
    return nh, mine_nh

def main():
    data = json.loads(RULES.read_text(encoding="utf-8"))
    nh, mine_nh = build()
    l = data["rules"]["l360"]
    l["nh"] = nh
    l["mine"]["$uid"]["nh"] = mine_nh
    RULES.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Đã ghép luật nhánh l360/nh vào", RULES.relative_to(ROOT))

if __name__ == "__main__":
    main()
