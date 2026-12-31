"""Bản nhạc nhẹ cho máy học sinh: một kênh, 32 kHz, 48 kb/giây (khoảng 1 MB mỗi bài thay vì 2,7 MB), giữ nguyên thời điểm nối vòng.
   python3 tools/nhac/ban_nhe.py   → assets/nhac/hs/<bài>.m4a và khoá "nhe" trong assets/nhac/nhac.json. Chạy lại sau mỗi lần đổi bài. Cần ffmpeg."""
import hashlib, json, os, subprocess
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets", "nhac")
f = f"{G}/nhac.json"; d = json.load(open(f, encoding="utf-8")); os.makedirs(f"{G}/hs", exist_ok=True)
for k, b in d["bai"].items():
    ra = f"{G}/hs/{b['f']}"
    if not os.path.isfile(ra) or os.path.getmtime(ra) < os.path.getmtime(f"{G}/{b['f']}"):
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{G}/{b['f']}", "-map", "0:a", "-ac", "1", "-ar", "32000", "-c:a", "aac", "-b:a", "48k", "-movflags", "+faststart", "-map_metadata", "-1", ra], check=True)
    b["nhe"] = {"f": f"hs/{b['f']}", "v": hashlib.md5(open(ra, "rb").read()).hexdigest()[:8]}
json.dump(d, open(f, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("xong", len(d["bai"]), "bài")
