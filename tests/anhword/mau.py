"""Đề mẫu tự đặt để thử trang Ảnh, PDF → Word: tiêu đề hai cột, phương án chung một dòng, bảng có ô gộp, hình, đáp án tô đỏ và gạch chân, phần đúng sai, phần trả lời ngắn."""
import base64, io
from PIL import Image, ImageDraw
def hinh():
    a = Image.new('RGB', (840, 360), '#e8f0fa'); d = ImageDraw.Draw(a); d.polygon([(40, 300), (220, 120), (380, 240), (540, 80), (800, 300)], fill='#7aa6d8'); d.ellipse((636, 46, 724, 134), fill='#f3b23c'); b = io.BytesIO(); a.save(b, 'PNG'); return base64.b64encode(b.getvalue()).decode()
CSS = '@page{size:A4;margin:18mm 15mm 16mm 20mm}body{font:12pt/1.35 "Liberation Serif","Times New Roman",serif;margin:0;color:#000}p{margin:0 0 4px}.c{text-align:center}.h{display:flex}.h>div{width:50%;text-align:center}.o4{display:grid;grid-template-columns:repeat(4,25%)}.o2{display:grid;grid-template-columns:50% 50%}table{border-collapse:collapse;width:100%;margin:6px 0}td{border:1px solid #000;padding:3px 6px;vertical-align:top}.d{color:#f00}.ng{page-break-before:always}'
def o(ch, *l): return f'<div class="{ch}">' + ''.join(f'<span{" class=d" if x.startswith("*") else ""}><b>{x.lstrip("*")[:2]}</b>{x.lstrip("*")[2:]}</span>' for x in l) + '</div>'
def html():
    return f'''<!doctype html><meta charset="utf-8"><style>{CSS}</style>
<div class="h"><div>SỞ GDĐT MẪU<br><b>TRƯỜNG THPT THỬ NGHIỆM</b></div><div><b>ĐỀ KIỂM TRA CUỐI KÌ I</b><br><i>Thời gian làm bài: 45 phút</i></div></div>
<p>&nbsp;</p>
<p><b>PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn.</b> Thí sinh trả lời từ câu 1 đến câu 6.</p>
<p><b>Câu 1.</b> Kinh đô của nước ta dưới thời nhà Lý đặt ở đâu?</p>
{o("o4", "A. Hoa Lư.", "*B. Thăng Long.", "C. Phú Xuân.", "D. Cổ Loa.")}
<p><b>Câu 2.</b> Chiến thắng nào của quân dân ta diễn ra trên sông Bạch Đằng năm 938?</p>
{o("o2", "*A. Chiến thắng quân Nam Hán.", "B. Chiến thắng quân Tống.", "C. Chiến thắng quân Nguyên.", "D. Chiến thắng quân Thanh.")}
<p><b>Câu 3.</b> Bảng dưới đây ghi một số sự kiện, chọn nhận xét đúng.</p>
<table><tr><td><b>Thời gian</b></td><td><b>Sự kiện</b></td><td><b>Ghi chú</b></td></tr><tr><td>Năm 1010</td><td>Dời đô ra Thăng Long</td><td rowspan="2">Thời Lý</td></tr><tr><td>Năm 1070</td><td>Dựng Văn Miếu</td></tr></table>
<p><b>A.</b> Hai sự kiện đều diễn ra dưới thời Trần.</p><p><b>B.</b> Hai sự kiện cách nhau một thế kỉ.</p><p class="d"><b>C.</b> Hai sự kiện đều diễn ra dưới thời Lý.</p><p><b>D.</b> Văn Miếu có trước khi dời đô.</p>
<p><b>Câu 4.</b> Quan sát hình minh hoạ và cho biết hình vẽ cảnh gì.</p>
<p class="c"><img width="420" height="180" src="data:image/png;base64,{hinh()}"></p>
{o("o4", "*A. Núi.", "B. Biển.", "C. Làng.", "D. Chợ.")}
<div class="ng"></div>
<p><b>Câu 5.</b> Nội dung nào <u>không</u> phản ánh đúng vai trò của sông ngòi đối với cư dân trồng lúa nước vùng đồng bằng, xét cả nguồn nước tưới, phù sa bồi đắp và đường giao thông?</p>
<p><b>A.</b> Cung cấp nước tưới.</p><p><b>B.</b> Bồi đắp phù sa.</p><p><b>C.</b> Là đường đi lại.</p><p class="d"><b>D.</b> Làm khí hậu lạnh quanh năm.</p>
<p><b>Câu 6.</b> Người xưa chọn đất đóng đô thường xét điều gì?</p>
<p><b>A.</b> Địa thế.</p><p><b>B.</b> Nguồn nước.</p><p><b>C.</b> Đường giao thông.</p><p><b>D.</b> Cả ba điều trên.</p>
<p><b>PHẦN II. Câu trắc nghiệm đúng sai.</b> Thí sinh trả lời câu 1.</p>
<p><b>Câu 1.</b> Đọc đoạn tư liệu do người soạn tự viết sau đây:</p>
<p><i>“Làng ở ven sông, sáng nghe tiếng chèo, chiều nghe tiếng trống đình.”</i></p>
<p class="d"><b>a)</b> Đoạn trên nói về một làng ven sông.</p><p><b>b)</b> Làng không có đình.</p><p class="d"><b>c)</b> Người làng đi lại bằng thuyền.</p><p><b>d)</b> Đoạn trên nói về thành thị.</p>
<p><b>PHẦN III. Câu trắc nghiệm trả lời ngắn.</b> Thí sinh trả lời câu 1.</p>
<p><b>Câu 1.</b> Từ năm 938 đến năm 1010 là bao nhiêu năm?</p><p class="d">Đáp án: 72</p>
<p class="c"><b>---------- HẾT ----------</b></p>'''
async def pdf(trinh_duyet, ra):
    """Cần Chromium: in trang trên thành PDF có chữ."""
    c = await trinh_duyet.new_context(); t = await c.new_page(); await t.set_content(html()); await t.pdf(path=ra, prefer_css_page_size=True, print_background=True); await c.close()
async def anh(trinh_duyet, mau_ten):
    """Hai trang trên thành hai ảnh, như ảnh chụp đề: mau_ten có %d cho số trang."""
    c = await trinh_duyet.new_context(viewport={'width': 794, 'height': 1123}, device_scale_factor=1.6); t = await c.new_page(); h = html()
    for i, p in enumerate(h.split('<div class="ng"></div>')): await t.set_content((p if i == 0 else f'<!doctype html><meta charset="utf-8"><style>{CSS}</style>' + p).replace('body{', 'body{padding:68px 57px 60px 76px;background:#fff;')); await t.screenshot(path=mau_ten % (i + 1), type='jpeg', quality=72)
    await c.close()
