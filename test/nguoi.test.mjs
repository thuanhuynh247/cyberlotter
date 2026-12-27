import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../app/js/core.js';
import { DIP, taoTuDip } from '../app/js/dip.js';
import { doanHinh, HINH } from '../app/js/giai.js';

const gon = (t) => C.docNguoi(t).map((x) => [x.so, x.ten, x.bp]);
test('dán từ Excel: nhiều kiểu cột', () => {
  assert.deepEqual(gon('STT\tHọ và tên\tBộ phận\n1\tNguyễn Văn An\tKế toán\n2\tLê Thị Bình\tXưởng sợi 1'), [[null, 'Nguyễn Văn An', 'Kế toán'], [null, 'Lê Thị Bình', 'Xưởng sợi 1']]);
  assert.deepEqual(gon('Số vé\tHọ đệm\tTên\tLớp\n105\tTrần Minh\tChâu\t5A\n101\tHồ\tDũng\t4B'), [[105, 'Trần Minh Châu', '5A'], [101, 'Hồ Dũng', '4B']]);
  assert.deepEqual(gon('Nguyễn Văn An, Kế toán\nLê Thị Bình, Kho'), [[null, 'Nguyễn Văn An', 'Kế toán'], [null, 'Lê Thị Bình', 'Kho']]);
  assert.deepEqual(gon('Nguyễn Văn An\r\nLê Thị Bình\r\n\r\n'), [[null, 'Nguyễn Văn An', ''], [null, 'Lê Thị Bình', '']]);
  assert.deepEqual(gon('1\tAn\n2\tBình'), [[null, 'An', ''], [null, 'Bình', '']]);
  assert.deepEqual(gon('205\tAn\t5A\n207\tBình\t5B'), [[205, 'An', '5A'], [207, 'Bình', '5B']]);
  assert.deepEqual(gon(''), []);
});
test('gắn tên vào số vé', () => {
  const tt = C.trangThaiMoi(); tt.ve.tuSo = 1; tt.ve.soLuong = 100;
  assert.equal(C.ganNguoi(tt, C.docNguoi('An\nBình\nChâu')), '');
  assert.equal(tt.ve.soLuong, 3); assert.deepEqual(C.nguoiCua(tt, 2), { ten: 'Bình', bp: '' }); assert.equal(C.nguoiCua(tt, 9), null);
  const t2 = C.trangThaiMoi(); t2.ve.tuSo = 1000; t2.ve.soLuong = 100;
  assert.equal(C.ganNguoi(t2, C.docNguoi('1005\tAn\n1010\tBình')), ''); assert.equal(t2.ve.soLuong, 100); assert.equal(t2.ve.tuSo, 1000);
  assert.equal(C.ganNguoi(t2, C.docNguoi('5\tAn\n9\tBình')), ''); assert.equal(t2.ve.tuSo, 5); assert.equal(t2.ve.soLuong, 5);
  assert.match(C.ganNguoi(t2, C.docNguoi('5\tAn\n5\tBình')), /bị lặp/);
});
test('chỉ vé có tên mới được quay', () => {
  const tt = C.trangThaiMoi(); tt.ve.tuSo = 1; tt.ve.soLuong = 50; tt.nguoi = [[7, 'An', ''], [9, 'Bình', ''], [11, '', '']]; tt.chiCoTen = true;
  assert.deepEqual(C.veConLai(tt), [7, 9]);
  tt.chiCoTen = false; assert.equal(C.veConLai(tt).length, 50);
});
test('lưu rồi mở lại giữ nguyên danh sách, bỏ dòng hỏng', () => {
  const tt = C.trangThaiMoi(); tt.nguoi = [[1000, 'An', '5A'], [1001, 'Bình', '']]; tt.chiCoTen = true;
  assert.deepEqual(C.lamSach(JSON.parse(JSON.stringify(tt))), tt);
  assert.deepEqual(C.lamSach({ ...tt, nguoi: [[1, 'A', 'x'], [1, 'B', ''], ['z', 'C'], null, [2, 5, 6]] }).nguoi, [[1, 'A', 'x'], [2, '', '']]);
});
test('mọi dịp đều tạo được chương trình hợp lệ', () => {
  for (const d of DIP) {
    const tt = taoTuDip(d.id, 'Trường A', 120);
    assert.deepEqual(C.lamSach(JSON.parse(JSON.stringify(tt))), tt, d.id);
    assert.ok(tt.giai.length >= 3 && tt.giai.every((g) => HINH[doanHinh(`${g.hienVat} ${g.ten}`)]), d.id); assert.equal(tt.ve.soLuong, 120);
  }
  const cu = taoTuDip('tatnien', 'Công ty B'); cu.ve.logo = 'data:image/png;base64,AAAA'; cu.san.toi = 33;
  const moi = taoTuDip('kyniem', 'Công ty B', 50, cu); assert.equal(moi.ve.logo, cu.ve.logo); assert.equal(moi.san.toi, 33); assert.equal(moi.san.nen, 'xanh');
});
test('hình cho quà học sinh', () => {
  for (const [k, v] of Object.entries({ 'Gấu bông': 'gaubong', 'Cặp sách': 'capsach', 'Ba lô': 'capsach', 'Bộ bút màu': 'butmau', 'Tập vở': 'sach', 'Bộ truyện thiếu nhi': 'sach', 'Quả bóng đá': 'bongda', 'Đồng hồ thông minh': 'dongho', 'Xe đạp': 'xedap', 'Chỉ vàng 9999': 'vang' })) assert.equal(doanHinh(k), v, k);
});
