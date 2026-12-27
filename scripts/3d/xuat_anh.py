"""Nén hình đã dựng thành ảnh dùng trong ứng dụng. Chạy: python xuat_anh.py thu_muc_dung [thu_muc_du_phong ...]"""
import sys, os
from PIL import Image
RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'app', 'img'); os.makedirs(RA, exist_ok=True)
def mo(t):
    for d in sys.argv[1:]:
        if os.path.exists(f'{d}/{t}.png'): return Image.open(f'{d}/{t}.png')
    print('thieu', t); return None
def cat(i): i = i.convert('RGBA'); return i.crop(i.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
for t in 'xemay tulanh maygiat locnuoc dienthoai lockhi noicom loakeo nuocnong tivi hopqua lixi vang laptop xedap quat noichien dieuhoa'.split():
    if i := mo(t): i = cat(i); i.thumbnail((720, 720), Image.LANCZOS); i.save(f'{RA}/{t}.webp', quality=90, method=6)
for t in 'buc-do buc-xanh buc-cao-do buc-cao-xanh mai'.split():
    if i := mo(t): i = cat(i); i.thumbnail((1200, 1200), Image.LANCZOS); i.save(f'{RA}/{t}.webp', quality=90, method=6)
for t in ('san-do', 'san-xanh'):
    if i := mo(t): i = i.convert('RGB'); i.save(f'{RA}/{t}.jpg', quality=90, optimize=True, progressive=True); i.resize((320, 180), Image.LANCZOS).save(f'{RA}/{t}-nho.jpg', quality=86)
for t in ('lua-do', 'lua-xanh'):
    if i := mo(t): i.convert('RGB').save(f'{RA}/{t}.jpg', quality=90, optimize=True)
print(sum(os.path.getsize(f'{RA}/{f}') for f in os.listdir(RA)) // 1024, 'KB')
