"""Câu có tư liệu, câu đúng sai: tư liệu trải hết khung ngang và kéo lên xuống được, mỗi ô đáp án một màu, phím mũi tên sang câu ngay.
  python3 tests/arena/tu_lieu.py [co phim keo khu chieu]      (cần Firebase giả lập, xem bo_thu.py; TRINHDUYET=webkit để thử trên nhân của Safari)
     co     soi bố cục mọi dạng câu ở chín cỡ màn: không đè, không tràn, chữ đủ to, bốn màu
     phim   phím mũi tên lúc đang làm và lúc đã hiện đúng sai
     keo    con lăn, giữ chuột, thanh kéo, nút nhắc, vuốt tay
     khu    Leo đỉnh, Phòng Thi, làm lại cuối bài
     chieu  màn chiếu khi thầy cô dẫn từng câu"""
import sys
os_env = __import__("os").environ; os_env.setdefault("THANHKEO", "1")
from bo_thu import *
CHON = sys.argv[1:] or ["co", "phim", "keo", "khu", "chieu"]
KX = os.environ.get("TRINHDUYET", "chromium") == "webkit"

# ---------- Bộ câu: chữ tự viết để thử, không lấy từ sách hay đề của ai ----------
DOAN = "Trong buổi họp làng hôm ấy, các cụ bàn nhiều về chuyện đắp lại con đê cũ sau mùa nước lớn. Người già kể rằng ngày trước cả làng cùng gánh đất, nhà nào cũng cử người, trai tráng lo phần nặng, phụ nữ và trẻ em lo cơm nước. Con đê nối liền hai bến, giữ cho cánh đồng phía trong khỏi ngập, lại là đường đi chợ của ba xã. "
THEM = "Sau mỗi vụ, phần việc được ghi vào sổ làng để năm sau chia lại cho đều. "
NGUON = "<p>(Người soạn tự viết để thử, dòng cuối của tư liệu)</p>"
GAN = f"<p><i>“Mùa nước năm ấy lên sớm, cả làng ra đê từ lúc gà chưa gáy.”</i></p><p>{THEM}</p>" + NGUON
VUA = f"<p>{DOAN}</p><p>{DOAN}</p>"
DAI = "".join(f"<p>Đoạn {k + 1}. {DOAN}{THEM * (1 + k % 2)}</p>" for k in range(7)) + NGUON
THO = "<br>".join(["Làng ta đắp lại đê xưa", "Người gánh đất, kẻ cơm trưa mang về", "Sông kia nước lớn bốn bề", "Mà đồng vẫn lúa, mà quê vẫn mùa."])
Y = ["Con đê cũ được đắp lại sau mùa nước lớn, mỗi nhà trong làng đều cử người tham gia theo phần việc đã chia.", "Theo tư liệu, con đê nối liền hai bến; cánh đồng phía trong nhờ thế mà khỏi ngập.", "Lời kể của người già cho thấy việc đắp đê chủ yếu do người ngoài làng làm thuê.", "Từ chuyện đắp đê có thể rút ra bài học: muốn giữ được mùa màng phải dựa vào sức của cả làng, chia việc rõ ràng và ghi “phần việc” vào sổ."]
NGAN = ["Con đê do cả làng cùng đắp.", "Chỉ trai tráng mới phải đi đắp đê.", "Con đê cũng là đường đi chợ.", "Sổ làng ghi phần việc từng nhà."]
VIEC = ["Đắp lại con đê cũ", "Xây đình mới", "Mở chợ phiên", "Chia ruộng công"]
ANH_THU = "data:image/png;base64," + __import__("base64").b64encode(open(GOC + "/assets/img/logo-l360-512.png", "rb").read()).decode()
def c(loai, q, opts, key, mat="", exp="", **k): return dict(dict(type=loai, q=q, mat=mat, opts=opts, rs=[], key=key, exp=exp, lv="B", tag="", pt=1, time=0, img="", media="", nodau=0), **k)
def danh(l):
    for i, q in enumerate(l): q["id"] = f"t{i}"
    return l
def bo_tl():
    return danh([c("tf", "Cho đoạn tư liệu sau đây:", Y, "1101", GAN, "Tư liệu nêu rõ cả làng cùng làm.", es=["", "", "Người già kể cả làng cùng gánh đất.", ""]), c("tf", "Đọc đoạn tư liệu sau đây:", NGAN, "1011", DAI, "Xem đoạn 1 và đoạn 2."), c("tf", "Đọc đoạn tư liệu sau đây:", Y, "1101", DAI),
        c("tf", "Đọc các nhận định sau về việc đắp đê.", NGAN, "1011"), c("tf", "Cho đoạn tư liệu: “" + DOAN * 4 + "”. Hãy xét các nhận định dưới đây.", Y, "1101"), c("tf", "Đọc các nhận định sau.", Y + NGAN[:2], "110110", VUA),
        c("mcq", "Nhận xét nào sau đây đúng về việc đắp lại con đê cũ của làng sau mùa nước lớn?", ["Diễn ra nhanh chóng nhờ làng bên sang làm giúp.", "Là việc riêng của các nhà ở sát bờ sông.", "Hoàn thành ngay trong buổi họp làng.", "Gắn với sức của cả làng, nhà nào cũng cử người."], "3"),
        c("mcq", "Đoạn tư liệu trên nói tới việc nào của làng?", VIEC, "0", DAI), c("mcq", "Đoạn tư liệu sau đây nói tới việc nào của làng?", VIEC, "0", GAN), c("mcq", "Bài thơ trên nhắc tới việc nào?", VIEC, "0", THO), c("multi", "Những việc nào được nhắc tới trong đoạn trích?", ["Gánh đất", "Lo cơm nước", "Đúc chuông", "Ghi sổ làng"], "0,1,3", VUA),
        c("tf", "Quan sát hình ảnh và đọc đoạn tư liệu sau:", Y, "1101", VUA, img=ANH_THU), c("sapxep", "Xếp các việc theo đúng thứ tự trong tư liệu.", ["Họp làng bàn việc", "Chia phần việc", "Gánh đất đắp đê", "Ghi sổ làng"], "0,1,2,3", DAI), c("dien", "Theo tư liệu, con đê nối liền mấy bến?", ["hai", "2"], "", VUA),
        c("ghep", "Nối mỗi nhóm người với việc của họ theo tư liệu.", ["Trai tráng", "Phụ nữ, trẻ em", "Các cụ", "Cả làng"], "0,1,2,3", DAI, rs=["Gánh phần nặng", "Lo cơm nước", "Bàn bạc ở đình", "Cùng gánh đất"]), c("phanloai", "Xếp các việc vào đúng nhóm theo đoạn tư liệu trên.", ["Gánh đất", "Nấu cơm", "Họp bàn", "Ghi sổ"], "0,0,1,1", VUA, rs=["Ngoài đê", "Ở đình"]),
        c("chotrong", "Con đê nối liền [[hai bến]], giữ cho [[cánh đồng]] phía trong khỏi ngập, lại là [[đường đi chợ]] của ba xã.", ["một bến"], "", DAI), c("essay", "Viết đoạn văn ngắn nêu suy nghĩ của em về việc làng trong tư liệu.", [], "", DAI)])

async def phien(M, qs, meta=None, **cfg):
    m = dict(mode="toc", kind="live", pace="hs", status="run", show=2, review=2, edit=False, tries=1, start=int(time.time() * 1000) - 1000); m.update(meta or {})
    k = dict(khu="nhip", cd="sandau", kc="dua", gm=0, time=0, tg="khong", lb=False, exp=True, pw=0, em=True, tf="bo", shufQ=False, shufO=False, theo=False, skip=True); k.update(cfg); m["cfg"] = {a: b for a, b in k.items() if b is not None}
    return await M.gv.evaluate("([q,m,t])=>L360.Arena.create(L360.store.auth.user.uid,{title:t,id:'tulieu'},q,m)", [qs, m, "Việc làng"])
async def may(M, ma, ten="Hoài An", w=1512, h=861, cho_cau=True, **k):
    g = await M.hs(ma, ten, w, h, **k)
    if cho_cau: await g.wait_for_selector(".man-hoi .de", timeout=20000); await g.wait_for_timeout(600)
    return g
async def toi(g, i): await g.evaluate("""async(i)=>{const HS=L360.HS;HS.Lam.ds();await new Promise(r=>setTimeout(r,90));const b=document.querySelector(`.hop [data-c="${i}"]`);b.disabled=false;b.click()}""", i); await g.wait_for_timeout(560)
SO = "(()=>{const e=document.querySelector('.man-hoi .de-so span');return e?e.textContent:(document.querySelector('.man')||{}).className||''})()"
async def chon(g, v):
    l = await g.evaluate("document.querySelector('.man-hoi').dataset.loai")
    if l == "tf":
        for k, x in enumerate(v): await g.click(f'.ds-n [data-tf="{k}"][data-x="{x}"]')
    elif l == "dien": await g.fill(".ar-in", v)
    else:
        for x in v.split(","): await g.click(f'.pa[data-o="{x}"]')
    if l != "mcq": await g.click("#send")
CUON = "(()=>{const m=document.querySelector('.de-k>.de-m');return m?Math.round(m.scrollTop):-1})()"

# ---------- Soi bố cục ---------- trả về các chỗ chưa ổn của câu đang mở
SOI = r"""()=>{
  const L=[],q=(s,e=document)=>e.querySelector(s),qq=(s,e=document)=>[...e.querySelectorAll(s)],R=e=>e.getBoundingClientRect(),G=q('.man-hoi'),de=q('.de',G),tl=q('.tl',G),doc=L360.HS.doc(),doi=G.classList.contains('doi'),vw=innerWidth,vh=innerHeight;
  const chu=e=>{const g=document.createRange();g.selectNodeContents(e);return [...g.getClientRects()].filter(r=>r.width>2&&r.height>2)},de_=(a,b,t=1)=>a.left<b.right-t&&b.left<a.right-t&&a.top<b.bottom-t&&b.top<a.bottom-t,bao=(x,t)=>L.push(x+(t!==undefined?' '+JSON.stringify(t):''));
  const d=R(de),t=R(tl),k=q('.de-k',de),m=q('.de-k>.de-m',de),x=q('.de-x',de),so=q('.de-so',de),dau=q('.de-h',de),chan=R(q('.h-duoi,.thi-d',G)||q('.dai',G)).top;
  if(d.left<-1||d.right>vw+1)bao('khung câu hỏi tràn ngang');
  if(!doc&&!doi&&d.bottom>t.top+1)bao('khung câu hỏi chạm phần trả lời',[d.bottom,t.top]);
  if(!doc&&(d.top<R(G).top-20||d.bottom>chan+1))bao('khung câu hỏi ra ngoài màn',[d.top,d.bottom]);
  if(m){
    const mr=R(m),con=m.scrollHeight-m.clientHeight;
    if(!doi&&!G.classList.contains('man-thi')&&d.width<Math.min(vw-40,vw*.9))bao('tư liệu chưa trải hết bề ngang',[d.width,vw]);
    if(mr.bottom>d.bottom+1||mr.top<d.top-1)bao('ô tư liệu lòi khỏi khung',[mr.bottom,d.bottom]);
    if(con>8){if(!k.classList.contains('con'))bao('còn chữ mà không báo');if(getComputedStyle(x).display==='none')bao('thiếu nút nhắc kéo');if(mr.height<(vh<480?60:84))bao('ô tư liệu quá thấp',mr.height)}
    else if(getComputedStyle(x).display!=='none')bao('hết chữ mà nút nhắc vẫn còn');
    const fs=parseFloat(getComputedStyle(m).fontSize);if(fs<(vw>=1100?19.5:16.5))bao('chữ tư liệu nhỏ',fs);
    if(getComputedStyle(m).overflowY!=='auto')bao('ô tư liệu không kéo được');
  }
  if(dau)for(const e of qq('.de-q',dau))for(const r of chu(e)){if(r.bottom>d.bottom+1||r.right>d.right+1)bao('câu hỏi bị cắt');if(k&&de_(r,R(k),2))bao('câu hỏi đè tư liệu')}
  if(so)for(const e of [dau&&q('.de-q',dau),dau&&q('.de-l',dau),m,k?null:q('.de-q',de)].filter(Boolean))for(const r of chu(e).slice(0,3))if(r.width>0&&de_(r,R(so),3)&&r.top<d.bottom)bao('viên số câu đè chữ',[Math.round(r.top),Math.round(R(so).bottom)]);
  const nhan=q('.h-nhan',G);if(nhan&&dau)for(const e of qq('.de-q,.de-l',dau))for(const r of chu(e))if(getComputedStyle(e).visibility!=='hidden'&&de_(r,R(nhan),2))bao('nhãn góc phải đè chữ');
  const o=qq('.pa,.ds-h,.sx-t',tl).filter(e=>e.offsetParent),keo=doc||tl.scrollHeight>tl.clientHeight+2;
  for(const e of o){const r=R(e),p=q('.pa-t,p,.sx-c',e);if(!keo&&(r.bottom>chan+1||r.top<t.top-1))bao('ô đáp án ra ngoài',[r.bottom,chan]);for(const z of chu(p))if(z.bottom>r.bottom+1||z.top<r.top-1||z.right>r.right+1||z.left<r.left-1){bao('chữ tràn khỏi ô đáp án');break}const n=q('.ds-n',e);if(n&&chu(p).some(z=>de_(z,R(n),1)))bao('chữ đè nút Đúng Sai');const fs=parseFloat(getComputedStyle(p).fontSize);if(fs<(doc||vw<1100?15.5:17.5))bao('chữ đáp án nhỏ',fs)}
  for(let i=1;i<o.length;i++)if(de_(R(o[i-1]),R(o[i])))bao('hai ô đáp án đè nhau');
  if(o.length>1&&!G.classList.contains('fb')){const mau=o.slice(0,6).map(e=>getComputedStyle(e).backgroundImage);if(new Set(mau).size!==mau.length)bao('các ô chưa khác màu')}
  if(!doc&&keo&&!tl.classList.contains('keo')&&!/essay|phanloai/.test(G.dataset.loai)&&getComputedStyle(tl).overflowY!=='auto')bao('phần trả lời bị cắt mà không kéo được');
  return L}"""
CO = ((1920, 1080), (1512, 861), (1366, 625), (1280, 720), (1024, 700), (844, 390), (768, 1024), (390, 800), (360, 640))
async def co(M):
    Q = bo_tl(); ma = await phien(M, Q); g = await may(M, ma, has_touch=False)
    for chu in (0, 1):
        if chu: await g.evaluate("L360.HS.caiDat.dat('chu',true)")
        for w, h in CO if not chu else CO[1:4] + CO[7:8]:
            await g.set_viewport_size({"width": w, "height": h}); await g.wait_for_timeout(250); loi = []
            for i in range(len(Q)):
                await toi(g, i); loi += [f"câu {i + 1} {x}" for x in await g.evaluate(SOI)]
                if ANH and not chu: await anh(g, f"co-{w}-{i + 1:02d}")
            kt(f"{w}×{h}{' chữ to' if chu else ''}: {len(Q)} câu không đè, không tràn, mỗi ô một màu", not loi, loi[:5])
    await g.evaluate("L360.HS.caiDat.dat('chu',false)")
    # Đã hiện đúng sai: lời giải từng ý, lời giải chung mở ra vẫn không đè
    for w, h in ((1512, 861), (1366, 625), (844, 390), (390, 800)):
        m2 = await phien(M, Q); g = await may(M, m2, "Gia Bảo", w, h); loi = []
        for i, v in ((0, "1110"), (1, "1000"), (2, "0000"), (4, "1100"), (6, "0"), (7, "1"), (8, "2"), (10, "0,2")):
            await toi(g, i); await chon(g, v); await cho(g, "!!document.querySelector('.man-hoi.fb')"); await g.evaluate("L360.HS.Hoi.dungTu()"); await g.wait_for_timeout(900); loi += [f"câu {i + 1} {x}" for x in await g.evaluate(SOI) if "ra ngoài" not in x or w > 800]
            b = await g.evaluate("()=>{const d=document.querySelector('.dai'),a=d.querySelector('.dai-c').getBoundingClientRect(),n=[...d.querySelectorAll('.dk button')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());return n.some(r=>r.left<a.right-1&&a.left<r.right-1)||n.some((r,i)=>n.some((s,j)=>j>i&&r.left<s.right-1&&s.left<r.right-1))}")
            if b: loi.append(f"câu {i + 1} nút đè chữ trên dải kết quả")
            if ANH: await anh(g, f"xong-{w}-{i + 1:02d}")
        kt(f"{w}×{h}: hiện đúng sai và lời giải, không đè", not loi, loi[:5]); await g.context.close()

async def phim(M):
    ma = await phien(M, bo_tl()); g = await may(M, ma, has_touch=False); K = g.keyboard
    for k in ("ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"): await K.press(k)
    await g.wait_for_timeout(200); kt("đang làm mà bấm mũi tên: vẫn ở câu cũ", await g.evaluate(SO) == "1 / 18")
    await chon(g, "1100"); await cho(g, "!!document.querySelector('.man-hoi.fb')"); kt("dải kết quả nhắc phím mũi tên", await g.evaluate("(()=>{const e=document.querySelector('#sang span');return !!e&&getComputedStyle(e).display!=='none'})()"))
    t = time.time(); await K.press("ArrowRight"); kt("mũi tên phải: sang câu ngay", await cho(g, SO + "==='2 / 18'", 1500) and time.time() - t < 1)
    await g.wait_for_timeout(250); await K.press("ArrowDown"); await g.wait_for_timeout(500); a = await g.evaluate(CUON); await K.press("PageDown"); await g.wait_for_timeout(800); b = await g.evaluate(CUON); await K.press("ArrowUp"); await g.wait_for_timeout(500); d = await g.evaluate(CUON)
    kt("đang làm: phím lên, xuống, PageDown kéo tư liệu", 60 < a < 110 and b > a + 200 and d < b and await g.evaluate(SO) == "2 / 18", (a, b, d))
    for _ in range(40): await K.down("ArrowDown")
    await K.up("ArrowDown"); await g.wait_for_timeout(300); kt("giữ phím xuống: tới dòng cuối thì nút nhắc tự mất", await g.evaluate("(()=>{const m=document.querySelector('.de-m');return m.scrollTop>=m.scrollHeight-m.clientHeight-2&&getComputedStyle(document.querySelector('.de-x')).display==='none'})()"))
    for ph, v, i in (("ArrowDown", "1011", 3), ("ArrowLeft", "1110", 4), ("ArrowUp", "1011", 5)):
        await chon(g, v); await cho(g, "!!document.querySelector('.man-hoi.fb')"); await K.press(ph); kt(f"{ph}: sang câu {i} ngay", await cho(g, SO + f"==='{i} / 18'", 900), await g.evaluate(SO)); await g.wait_for_timeout(260)
    await chon(g, "1100"); await cho(g, "!!document.querySelector('.man-hoi.fb')")
    for _ in range(12): await K.down("ArrowRight"); await g.wait_for_timeout(25)
    await K.up("ArrowRight"); kt("giữ phím mũi tên: chỉ sang đúng một câu", await g.evaluate(SO) == "6 / 18", await g.evaluate(SO))
    await g.wait_for_timeout(260); await chon(g, "000000"); await cho(g, "!!document.querySelector('.man-hoi.fb')"); t = time.time(); await cho(g, SO + "==='7 / 18'", 6000); t = time.time() - t; kt("không bấm gì: chừng 3 giây rồi tự sang", 2.4 < t < 3.9, t)
    await g.wait_for_timeout(260); await K.press("1"); await cho(g, "!!document.querySelector('.man-hoi.fb')"); await K.press("ArrowDown"); kt("trắc nghiệm: chọn bằng phím số rồi mũi tên", await cho(g, SO + "==='8 / 18'", 900))
    await g.wait_for_timeout(260); await g.click('.pa[data-o="0"]'); await cho(g, "!!document.querySelector('.man-hoi.fb')"); await g.wait_for_timeout(450); await g.click("#sang"); kt("bấm chuột vào mũi tên trên dải kết quả", await cho(g, SO + "==='9 / 18'", 900))
    # lời giải: dừng lại đọc thì máy không tự sang; lời giải dài thì lên xuống để kéo
    dai = danh([c("mcq", "Câu có lời giải rất dài", VIEC, "0", "", "<p>" + "</p><p>".join([DOAN] * 9) + "</p>"), c("mcq", "Câu kế", VIEC, "0")]); m2 = await phien(M, dai); q = await may(M, m2, "Gia Bảo", has_touch=False)
    await q.keyboard.press("2"); await cho(q, "!!document.querySelector('.man-hoi.fb .lg')"); await q.wait_for_timeout(450); await q.click(".lg"); await q.wait_for_timeout(3300); kt("chạm vào lời giải: máy đứng lại", await q.evaluate(SO) == "1 / 2"); await q.keyboard.press("ArrowDown"); await q.wait_for_timeout(450)
    kt("đang đọc lời giải dài: phím xuống kéo lời giải", await q.evaluate("document.querySelector('.lg').scrollTop") > 40 and await q.evaluate(SO) == "1 / 2"); await q.keyboard.press("ArrowRight"); kt("  mũi tên phải thì sang câu", await cho(q, SO + "==='2 / 2'", 900))

async def keo(M):
    ma = await phien(M, bo_tl()); g = await may(M, ma, has_touch=False); ms = g.mouse; await toi(g, 1); x, y, w, h = await g.evaluate("(()=>{const r=document.querySelector('.de-m').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()"); ve = lambda: g.evaluate("document.querySelector('.de-m').scrollTop=0")
    if not KX: await ms.move(x + w / 2, y + h / 2); await ms.wheel(0, 240); await g.wait_for_timeout(500); a = await g.evaluate(CUON); kt("con lăn chuột", 150 < a < 330, a); await ve()
    await ms.move(x + 300, y + h - 80); await ms.down(); await ms.move(x + 300, y + h - 280, steps=12); b = await g.evaluate(CUON); await g.wait_for_timeout(130); await ms.up(); await g.wait_for_timeout(600); d = await g.evaluate(CUON); await ms.move(x + 300, y + 60, steps=5); await g.wait_for_timeout(200)
    kt("giữ chuột kéo: tư liệu chạy theo tay, thả ra là thôi, không bôi đen chữ", 185 < b < 210 and await g.evaluate(CUON) == d and await g.evaluate("String(getSelection())") == "", (b, d))
    if not KX:
        await ve(); await ms.move(x + w - 6, y + 40); await ms.down(); await ms.move(x + w - 6, y + 140, steps=8); await g.wait_for_timeout(150); d = await g.evaluate(CUON); await ms.up(); await ms.move(x + w / 2, y + 30, steps=6); await g.wait_for_timeout(200); kt("nắm thanh kéo", d > 120 and await g.evaluate(CUON) == d, d)
    await ve(); await g.wait_for_timeout(120); await g.click(".de-x"); await g.wait_for_timeout(900); d = await g.evaluate(CUON); kt("nút “Kéo xuống đọc tiếp”", abs(d - h * .8) < 14, (d, h * .8))
    await g.click('.ds-n [data-tf="0"][data-x="1"]'); kt("kéo xong vẫn chọn đáp án bình thường", await g.evaluate("document.querySelector('.ds-n [data-tf=\"0\"][data-x=\"1\"]').classList.contains('on')"))
    if KX: return
    m = await may(M, ma, "Minh Châu", 390, 800); await toi(m, 1); cd = await m.context.new_cdp_session(m); r = await m.evaluate("(()=>{const r=document.querySelector('.de-m').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"); await cd.send("Input.dispatchTouchEvent", dict(type="touchStart", touchPoints=[dict(x=r[0], y=r[1] + 60)]))
    for k in range(12): await cd.send("Input.dispatchTouchEvent", dict(type="touchMove", touchPoints=[dict(x=r[0], y=r[1] + 48 - 12 * k)])); await m.wait_for_timeout(16)
    await cd.send("Input.dispatchTouchEvent", dict(type="touchEnd", touchPoints=[])); await m.wait_for_timeout(600); d = await m.evaluate(CUON); kt("điện thoại: vuốt trong ô", d > 90, d)

async def khu(M):
    Q = bo_tl(); q4 = danh([dict(Q[i]) for i in (0, 6, 7, 2)])
    # Leo đỉnh: câu quay lại có nhãn “Lần 2”; màn qua chặng bấm mũi tên là đi
    ma = await phien(M, q4, dict(tries=0), khu="tinh", cd="hoanglien", kc="dinh", pw=False, goal=80, va=99, chang=1, skip=None); g = await may(M, ma, has_touch=False); loi = []; qua = False
    for k in range(10):
        if not await cho(g, "!!document.querySelector('.man-hoi,.man-qua')", 1500): break
        if await g.evaluate("(document.querySelector('.man')||{}).className.includes('man-qua')"): qua = True; t = time.time(); await g.keyboard.press("ArrowRight"); await cho(g, "!document.querySelector('.man-qua')", 1500); t = time.time() - t; kt("Leo đỉnh: màn qua chặng, bấm mũi tên là đi luôn", t < 1, t); await g.wait_for_timeout(300)
        if not await cho(g, "!!document.querySelector('.man-hoi')", 1500): break
        loi += await g.evaluate(SOI); n = await g.evaluate("[document.querySelector('.man-hoi').dataset.loai,!!document.querySelector('.h-nhan')]")
        if ANH: await anh(g, f"tinh-{k}")
        if n[0] == "tf": await chon(g, "1101" if n[1] else "1100")
        else: dung = await g.evaluate("(()=>{const H=L360.HS.Hoi.dang();return H.q.opts.findIndex(o=>/nhà nào cũng cử người|Đắp lại con đê cũ/.test(o))})()"); await chon(g, str(dung))
        await cho(g, "!!document.querySelector('.man-hoi.fb')"); await g.keyboard.press("ArrowRight"); await cho(g, "!document.querySelector('.man-hoi.fb')", 1500); await g.wait_for_timeout(260)
    kt("Leo đỉnh: không đè, không tràn, kể cả câu quay lại có nhãn", not loi, loi[:4]); kt("  có đi qua màn qua chặng", qua)
    # Phòng Thi: trái phải đổi câu như cũ, lên xuống kéo tư liệu
    ma = await phien(M, q4, dict(mode="thi", show=0), khu="thi", kc=None, total=0, pw=False, skip=None); g = await may(M, ma, "Gia Bảo", cho_cau=False, has_touch=False); await g.click("text=Bắt đầu"); await cho(g, "!!document.querySelector('.man-thi .de')"); await g.wait_for_timeout(600); loi = []
    for k in range(4):
        loi += await g.evaluate(SOI)
        if ANH: await anh(g, f"thi-{k}")
        if k == 2: await g.keyboard.press("ArrowDown"); await g.wait_for_timeout(500); kt("Phòng Thi: phím xuống kéo tư liệu, không đổi câu", await g.evaluate(CUON) > 40 and "Câu 3" in await g.evaluate(SO))
        if k < 3: await g.keyboard.press("ArrowRight"); await g.wait_for_timeout(450)
    kt("Phòng Thi: mũi tên phải sang câu, bố cục ổn", not loi and "Câu 4" in await g.evaluate(SO), loi[:4] or await g.evaluate(SO))
    # Làm lại cuối bài
    ma = await phien(M, danh([dict(Q[0]), dict(Q[6])]), sua=True); g = await may(M, ma, "Minh Châu", has_touch=False)
    for v in ("1100", "0"): await chon(g, v); await cho(g, "!!document.querySelector('.man-hoi.fb')"); await g.keyboard.press("ArrowRight"); await g.wait_for_timeout(330)
    moi = await cho(g, "!!document.querySelector('.man-bao')", 1500); t = time.time(); await g.keyboard.press("ArrowDown"); ok = await cho(g, "!!document.querySelector('.man-hoi .h-nhan')", 1200); kt("làm lại cuối bài: bấm mũi tên là vào luôn, khỏi chờ lời mời", moi and ok and time.time() - t < .9, (moi, ok, time.time() - t)); await g.wait_for_timeout(500); l = await g.evaluate(SOI); kt("  câu làm lại có nhãn, không đè chữ", not l, l)

async def chieu(M):
    Q = bo_tl(); q = danh([dict(Q[i]) for i in (0, 2, 5, 4, 7, 8, 10, 11, 6, 3)]); N = len(q)
    for w, h in ((1600, 900), (1024, 768)):
        ma = await phien(M, q, dict(status="wait", pace="gv")); L = Lop(ma, 24); L.vao(); g = await M.chieu(ma, w, h); hs = await may(M, ma, "Hoài An", cho_cau=False, has_touch=False) if w == 1600 else None; loi = []; await g.wait_for_timeout(800)
        for i in range(N):
            for b in ("hoi", "mo"):
                await g.evaluate("L360.AHost.step()"); await g.wait_for_timeout(5200 if not i and b == "hoi" else 1100)
                loi += [f"câu {i + 1} {b} {x}" for x in await g.evaluate(r"""()=>{const L=[],q=s=>document.querySelector(s),R=e=>e.getBoundingClientRect(),t=q('.da-t'),p=q('.da-q'),o=q('.da-tl'),hs=[...document.querySelectorAll('.da-o>div,.da-y>div')],k=innerWidth/1600;
                  if(t.scrollHeight>t.clientHeight+2)L.push('tràn khung '+t.scrollHeight+'/'+t.clientHeight);
                  if(hs[0]&&R(p).bottom>R(hs[0]).top+1)L.push('câu hỏi đè phương án');
                  if(o){const c=o.scrollHeight-o.clientHeight;if(c>8&&getComputedStyle(q('.da-x')).display==='none')L.push('thiếu nút nhắc');if(R(o).bottom>R(p).bottom+1)L.push('tư liệu lòi ra');if(parseFloat(getComputedStyle(o).fontSize)<23.5)L.push('chữ tư liệu nhỏ');const h=q('.da-hc>.ar-q');if(h&&(R(h).bottom>R(p).bottom||R(h).top<R(p).top))L.push('câu hỏi bị cắt')}
                  for(const e of hs){const z=e.querySelector('p');if(z.scrollHeight>e.clientHeight+2||R(z).right>R(e).right)L.push('chữ tràn ô');if(parseFloat(getComputedStyle(z).fontSize)<17.5)L.push('chữ phương án nhỏ '+getComputedStyle(z).fontSize)}
                  return [...new Set(L)]}""")]
                if b == "hoi":
                    m = await g.evaluate("[...document.querySelectorAll('.da-o>div,.da-y>div')].slice(0,6).map(e=>getComputedStyle(e).backgroundImage)")
                    if m and len(set(m)) != len(m): loi.append(f"câu {i + 1} các ô trùng màu")
                    if hs and await cho(hs, f"document.querySelector('.man-hoi .de-so span')?.textContent==='{i + 1} / {N}'", 4000):
                        m2 = await hs.evaluate("[...document.querySelectorAll('.pa,.ds-h')].slice(0,6).map(e=>getComputedStyle(e).backgroundImage)")
                        if m and m2 and m != m2: loi.append(f"câu {i + 1} màu trên máy học sinh khác màn chiếu")
                if b == "hoi" and i == 1: a = await g.evaluate("document.querySelector('.da-tl').scrollTop"); await g.keyboard.press("ArrowDown"); await cho(g, f"document.querySelector('.da-tl').scrollTop>{a + 30}", 4000); z = await g.evaluate("document.querySelector('.da-tl').scrollTop"); kt(f"màn chiếu {w}×{h}: phím xuống kéo tư liệu", z > a + 30, (a, z))
                if ANH: await anh(g, f"chieu-{w}-{i + 1:02d}-{b}")
        kt(f"màn chiếu {w}×{h}: {N} câu, lúc hỏi và lúc công bố đều gọn, cùng màu với máy học sinh", not loi, loi[:6])

async def ham(M):
    await M.vao_gv()
    for k in CHON: print(f"== {k}", flush=True); await dict(co=co, phim=phim, keo=keo, khu=khu, chieu=chieu)[k](M)
chay(ham)
