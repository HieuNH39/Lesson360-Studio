"""Thao tác trên giao diện tổ chức mới của Arena, dùng chung cho các bài kiểm thử."""
import re
async def tao(t,B,cach='hs',kc=None,n=None,lop=None,th=None,them=(),sel=(),truoc=None):
    """Từ hộp chọn cách tổ chức đang mở -> tạo phòng -> về trang quản lí. cach: hs|gv|qr|thi|nha. them: [(thẻ mục, ô, giá trị)]"""
    await t.wait_for_selector('.tch');await t.click(f'.tch [data-k="{cach}"]');await t.wait_for_selector('#ok')
    if kc: await t.click(f'[data-kc="{kc}"]')
    if cach=='nha' and truoc: await t.click(f'[data-kieu="{truoc}"]')
    if lop: await t.select_option('#cl',lop)
    if n: await t.fill('#nq',str(n));await t.keyboard.press('Tab')
    if th: await t.click(f'[data-th="{th}"]')
    for s,v in sel: await t.select_option(s,v)
    if them:
        await t.click('#them')
        for m,s,v in them: await t.click(f'.them [data-t="{m}"]');await (t.select_option('.them '+s,v) if v is not None else t.click('.them '+s))
        await t.click('[data-xong]')
    await t.wait_for_timeout(200);await t.click('#ok')
    await t.wait_for_function("/arenachieu/.test(location.href)||/phien\\/\\d+/.test(location.hash)",timeout=20000)
    ma=re.search(r'(?:ma=|phien/)(\d{6})',t.url).group(1)
    if 'arenachieu' in t.url: await t.wait_for_timeout(500)
    await t.goto(B+f'arena.html#/phien/{ma}');await t.wait_for_selector('.ct-num,.ct-code',timeout=20000)
    if await t.locator('.cs').count(): await t.keyboard.press('Escape')
    return ma
