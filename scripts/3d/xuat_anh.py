"""Nén hình đã dựng thành ảnh dùng trong ứng dụng. Chạy: python xuat_anh.py thu_muc_dung [thu_muc_du_phong ...]"""
import sys, os
from PIL import Image
RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'app', 'img'); os.makedirs(RA, exist_ok=True)
def mo(t):
    for d in sys.argv[1:]:
        if os.path.exists(f'{d}/{t}.png'): return Image.open(f'{d}/{t}.png')
    print('thieu', t); return None
def cat(i): i = i.convert('RGBA'); return i.crop(i.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
for t in 'xemay tulanh maygiat locnuoc dienthoai lockhi noicom loakeo nuocnong tivi hopqua lixi vang laptop xedap quat noichien dieuhoa gaubong capsach sach butmau bongda dongho'.split():
    if i := mo(t): i = cat(i); i.thumbnail((720, 720), Image.LANCZOS); i.save(f'{RA}/{t}.webp', quality=90, method=6)
for t in 'buc-do buc-xanh buc-hoi buc-cao-do buc-cao-xanh buc-cao-hoi mai'.split():
    if i := mo(t): i = cat(i); i.thumbnail((1200, 1200), Image.LANCZOS); i.save(f'{RA}/{t}.webp', quality=90, method=6)
for t in ('san-do', 'san-xanh', 'san-hoi'):
    if i := mo(t): i = i.convert('RGB'); i.save(f'{RA}/{t}.jpg', quality=90, optimize=True, progressive=True); i.resize((320, 180), Image.LANCZOS).save(f'{RA}/{t}-nho.jpg', quality=86)
for t in ('lua-do', 'lua-xanh'):
    if i := mo(t): i.convert('RGB').save(f'{RA}/{t}.jpg', quality=90, optimize=True)
if i := mo('bieutuong'):
    from PIL import ImageDraw, ImageFilter
    i = cat(i); j = i.copy(); j.thumbnail((420, 420), Image.LANCZOS); j.save(f'{RA}/bieutuong.webp', quality=92, method=6)
    # biểu tượng cửa sổ: nền sơn mài đỏ, viền vàng
    S = 1024; nen = Image.new('RGBA', (S, S)); gr = Image.linear_gradient('L').resize((S, S)); do = Image.composite(Image.new('RGB', (S, S), '#5A0610'), Image.new('RGB', (S, S), '#B3151F'), gr)
    m = Image.new('L', (S * 2, S * 2), 0); ImageDraw.Draw(m).rounded_rectangle((30, 30, S * 2 - 30, S * 2 - 30), 400, fill=255); m = m.resize((S, S), Image.LANCZOS)
    v = Image.composite(Image.new('RGB', (S, S), '#C8872B'), Image.new('RGB', (S, S), '#FFE9A8'), gr); nen.paste(v, (0, 0), m)
    m2 = Image.new('L', (S * 2, S * 2), 0); ImageDraw.Draw(m2).rounded_rectangle((82, 82, S * 2 - 82, S * 2 - 82), 356, fill=255); m2 = m2.resize((S, S), Image.LANCZOS); nen.paste(do, (0, 0), m2)
    k = i.copy(); k.thumbnail((850, 850), Image.LANCZOS); b = Image.new('RGBA', (S, S)); b.paste(Image.new('RGB', k.size, '#1C0204'), ((S - k.width) // 2, (S - k.height) // 2 + 22), k.getchannel('A').point(lambda x: x // 2)); nen.alpha_composite(b.filter(ImageFilter.GaussianBlur(16))); nen.alpha_composite(k, ((S - k.width) // 2, (S - k.height) // 2)); nen.resize((512, 512), Image.LANCZOS).save(os.path.join(RA, '..', '..', 'build', 'icon.png'))
print(sum(os.path.getsize(f'{RA}/{f}') for f in os.listdir(RA)) // 1024, 'KB')
