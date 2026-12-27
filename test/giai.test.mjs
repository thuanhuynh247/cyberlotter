import test from 'node:test';
import assert from 'node:assert/strict';
import { docDanhSach, doanHinh, tuKhoa, xepThuTuQuay, HINH } from '../app/js/giai.js';
import * as C from '../app/js/core.js';

const MSV = `01 Xe Honda Air Blade
01 Tủ lạnh Sharp 4 cửa
02 Máy giặt
02 Máy lọc nước
02 iPhone 16
05 Máy lọc không khí
05 Nồi cơm điện Toshiba
02 Loa karaoke
02 Máy nước nóng`;

test('đọc đúng danh sách quà tất niên và đoán đúng hình', () => {
  const ds = docDanhSach(MSV);
  assert.deepEqual(ds.map((g) => [g.soLuong, g.ten, doanHinh(g.ten)]), [
    [1, 'Xe Honda Air Blade', 'xemay'], [1, 'Tủ lạnh Sharp 4 cửa', 'tulanh'], [2, 'Máy giặt', 'maygiat'], [2, 'Máy lọc nước', 'locnuoc'], [2, 'iPhone 16', 'dienthoai'],
    [5, 'Máy lọc không khí', 'lockhi'], [5, 'Nồi cơm điện Toshiba', 'noicom'], [2, 'Loa karaoke', 'loakeo'], [2, 'Máy nước nóng', 'nuocnong'],
  ]);
  const q = xepThuTuQuay(ds);
  assert.equal(q.at(-1).ten, 'Xe Honda Air Blade');
  assert.equal(q.at(-2).ten, 'Tủ lạnh Sharp 4 cửa');
  assert.deepEqual(q.slice(0, 2).map((g) => g.soLuong), [5, 5]);
});

test('nhận các cách viết khác nhau', () => {
  const g = (s) => { const [x] = docDanhSach(s); return [x.ten, x.hienVat, x.soLuong]; };
  assert.deepEqual(g('- Giải Nhất: 01 xe máy Vision'), ['Giải Nhất', 'Xe máy Vision', 1]);
  assert.deepEqual(g('Giải Khuyến khích - 10 phần quà'), ['Giải Khuyến khích', 'Quà', 10]);
  assert.deepEqual(g('3 x Quạt đứng'), ['Quạt đứng', '', 3]);
  assert.deepEqual(g('Quạt đứng x3'), ['Quạt đứng', '', 3]);
  assert.deepEqual(g('Tủ lạnh (02 cái)'), ['Tủ lạnh', '', 2]);
  assert.deepEqual(g('02 cái quạt'), ['Quạt', '', 2]);
  assert.deepEqual(g('2 máy giặt'), ['Máy giặt', '', 2]);
  assert.deepEqual(g('2 máy lạnh Daikin'), ['Máy lạnh Daikin', '', 2]);
  assert.deepEqual(g('1. Tivi Samsung 55 inch'), ['Tivi Samsung 55 inch', '', 1]);
  assert.deepEqual(g('iPhone 16'), ['iPhone 16', '', 1]);
  assert.deepEqual(g('01 Chỉ vàng 9999'), ['Chỉ vàng 9999', '', 1]);
  assert.deepEqual(g('05 Bộ bút màu'), ['Bộ bút màu', '', 5]);
  assert.deepEqual(docDanhSach('\n  \n'), []);
});

test('đoán hình cho các phần thưởng hay gặp', () => {
  const dung = { 'Máy lạnh Daikin 1HP': 'dieuhoa', 'Bình nước nóng Ariston': 'nuocnong', 'Tivi Samsung 55 inch': 'tivi', 'Smart TV LG': 'tivi', 'Nồi chiên không dầu': 'noichien', 'Xe đạp điện': 'xedap', '1 chỉ vàng 9999': 'vang', 'Rượu vang Đà Lạt': 'hopqua', 'Tiền mặt 5 triệu đồng': 'lixi', 'Giỏ quà Tết': 'hopqua', 'Quạt điều hòa': 'dieuhoa', 'Quạt đứng Senko': 'quat', 'Laptop Dell': 'laptop', '': 'hopqua' };
  for (const [k, v] of Object.entries(dung)) assert.equal(doanHinh(k), v, k);
  for (const v of Object.values(dung)) assert.ok(HINH[v]);
});

test('từ khoá tìm ảnh giữ tên hãng', () => {
  assert.equal(tuKhoa('Xe Honda Air Blade'), 'Honda Air Blade motor scooter');
  assert.equal(tuKhoa('Tủ lạnh Sharp 4 cửa'), 'Sharp refrigerator');
  assert.equal(tuKhoa('Máy giặt'), 'washing machine');
});

test('tham chiếu ảnh lạ trong tệp bị bỏ', () => {
  const t = C.lamSach({ ve: { anhNen: 'anh:../../x.png', toi: 'x' }, giai: [{ id: 'a', ten: 'A', soLuong: 1, anh: 'https://x/y.png' }, { id: 'b', ten: 'B', soLuong: 1, anh: 'anh:0123456789abcdef0123456789abcdef.png' }, { id: 'c', ten: 'C', soLuong: 1, anh: 'san:xemay' }], san: { nen: 'anh', anhNen: 'x' } });
  assert.deepEqual(t.giai.map((g) => g.anh), ['', 'anh:0123456789abcdef0123456789abcdef.png', 'san:xemay']);
  assert.equal(t.ve.anhNen, ''); assert.equal(t.ve.toi, 65); assert.equal(t.san.nen, 'do');
});

test('bộ vé bản 2.0 mở được ở bản mới, giữ nguyên mẫu vé và kết quả', () => {
  const cu = { phienBan: 2, ve: { ...C.boVeMoi(), mau: 'codien' }, giai: [{ id: 'nhat', ten: 'Giải Nhất', soLuong: 1, hienVat: 'Xe đạp' }], chuaBan: '1005', ketQua: [{ giaiId: 'nhat', ten: 'Lan', so: 1001, luc: 'x', vang: false }] };
  const t = C.lamSach(cu);
  assert.equal(t.ve.mau, 'codien'); assert.equal(t.ketQua[0].so, 1001); assert.equal(t.san.nen, 'do'); assert.equal(t.giai[0].anh, '');
});
