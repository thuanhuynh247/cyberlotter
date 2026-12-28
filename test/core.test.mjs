import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../app/js/core.js';

const D = new Date(2026, 11, 27);

test('can chi đúng với các năm đã biết', () => {
  assert.equal(C.canChi(2008), 'Mậu Tý');
  assert.equal(C.canChi(2024), 'Giáp Thìn');
  assert.equal(C.canChi(2025), 'Ất Tỵ');
  assert.equal(C.canChi(2026), 'Bính Ngọ');
  assert.equal(C.canChi(2027), 'Đinh Mùi');
  assert.equal(C.boVeMoi(D).dongPhu, 'Đinh Mùi 2027');
  assert.equal(C.namTet(new Date(2027, 0, 10)), 2027);
});

test('mọi kiểu xếp tờ đều in đủ, không trùng, không sót số', () => {
  for (const moiTo of [4, 5, 6, 8, 10]) for (const soLuong of [1, 3, 7, 98, 100, 101, 1234]) for (const xepChong of [true, false]) {
    const ve = { ...C.boVeMoi(D), moiTo, soLuong, xepChong };
    const all = [];
    for (let t = 0; t < C.soTo(ve); t++) all.push(...C.soTrenTo(ve, t));
    const co = all.filter((x) => x !== null).sort((a, b) => a - b);
    assert.deepEqual(co, Array.from({ length: soLuong }, (_, i) => 1000 + i), `${moiTo}/${soLuong}/${xepChong}`);
  }
});

test('xếp chồng: cắt rồi chồng các xấp lại thì liền số', () => {
  const ve = { ...C.boVeMoi(D), moiTo: 5, soLuong: 98, xepChong: true };
  const chong = [];
  for (let p = 0; p < 5; p++) for (let t = 0; t < C.soTo(ve); t++) { const n = C.soTrenTo(ve, t)[p]; if (n !== null) chong.push(n); }
  assert.deepEqual(chong, Array.from({ length: 98 }, (_, i) => 1000 + i));
});

test('số vé tự thêm số 0 cho đủ chữ số', () => {
  const ve = { ...C.boVeMoi(D), tuSo: 1, soLuong: 100 };
  assert.equal(C.hienSo(ve, 1), '001');
  assert.equal(C.hienSo({ ...ve, soLuong: 1000 }, 7), '0007');
  assert.equal(C.tien(2000), '2.000');
  assert.equal(C.tien(1250000), '1.250.000');
});

test('ô vé nằm gọn trong tờ A4', () => {
  for (const k of Object.keys(C.KHO)) {
    const g = C.khoVe(k);
    const cuoi = g.o.at(-1);
    assert.ok(Math.abs(cuoi.x + g.rong - (g.rongTo - C.LE)) < 1e-9);
    assert.ok(Math.abs(cuoi.y + g.cao - (g.caoTo - C.LE)) < 1e-9);
    assert.equal(g.o.length, +k);
  }
});

test('đọc vé chưa bán và báo phần sai', () => {
  const ve = { ...C.boVeMoi(D), tuSo: 1000, soLuong: 100 };
  const r = C.docDaySo('1005, 1010-1012; 1098 đến 1099\n2000, abc, 1020-1010', ve);
  assert.deepEqual([...r.so], [1005, 1010, 1011, 1012, 1098, 1099]);
  assert.deepEqual(r.loi, ['2000', 'abc', '1020-1010']);
});

test('quay số không ra vé chưa bán, không trùng, dừng khi hết vé', () => {
  const tt = C.trangThaiMoi(D);
  tt.ve.soLuong = 30; tt.chuaBan = '1000-1009';
  const ra = [];
  for (let i = 0; i < 20; i++) { const so = C.quayMotSo(tt); ra.push(so); tt.ketQua.push({ giaiId: 'kk', so, vang: i % 3 === 0 }); }
  assert.equal(new Set(ra).size, 20);
  assert.ok(ra.every((n) => n >= 1010 && n <= 1029));
  assert.throws(() => C.quayMotSo(tt), /Không còn vé/);
});

test('ngẫu nhiên đều: bỏ phần dư, kiểm bằng khi bình phương', () => {
  const day = [0xffffffff, 5]; // 0xffffffff nằm ngoài trần của n=10 nên phải lấy số kế
  assert.equal(C.ngauNhien(10, () => day.shift()), 5);
  const n = 50, N = 100000, dem = new Array(n).fill(0);
  for (let i = 0; i < N; i++) dem[C.ngauNhien(n)]++;
  const chi2 = dem.reduce((s, o) => s + (o - N / n) ** 2 / (N / n), 0);
  assert.ok(chi2 < 100, `chi2=${chi2}`); // bậc tự do 49, p ~ 0,00002
});

test('vắng mặt thì giải mở lại một suất', () => {
  const tt = C.trangThaiMoi(D);
  tt.giai = [{ id: 'nhat', ten: 'Nhất', soLuong: 1, hienVat: '' }];
  tt.ketQua = [{ giaiId: 'nhat', so: 1001, vang: false }];
  assert.equal(C.giaiKeTiep(tt), null);
  tt.ketQua[0].vang = true;
  assert.equal(C.giaiKeTiep(tt).id, 'nhat');
  assert.ok(!C.veConLai(tt).includes(1001));
});

test('đối chiếu tiền bán vé', () => {
  const tt = C.trangThaiMoi(D);
  tt.ve.donGia = 2000; tt.chuaBan = '1090-1099';
  assert.deepEqual(C.thongKe(tt), { phatHanh: 100, chuaBan: 10, ban: 90, thu: 180000, loi: [] });
});

test('tệp hỏng hoặc bị sửa tay không làm hỏng ứng dụng', () => {
  const boMa = (t) => { t.bingo.hat = ''; return t; }; // mã bộ thẻ bingo sinh ngẫu nhiên
  assert.deepEqual(boMa(C.lamSach(null, D)), boMa(C.trangThaiMoi(D)));
  const t = C.lamSach({ ve: { donVi: 5, tuSo: '-9', soLuong: 1e9, moiTo: 7, logo: 'javascript:alert(1)', mau: 'x' }, giai: [{ id: '"><b>', ten: 'A', soLuong: 'zz' }], ketQua: [{ so: 'a' }, { so: 1001, giaiId: 'x' }] }, D);
  assert.equal(t.ve.donVi, ''); assert.equal(t.ve.soLuong, C.SO_VE_TOI_DA); assert.equal(t.ve.moiTo, 5); assert.equal(t.ve.logo, '');
  assert.equal(t.giai[0].id, 'b'); assert.equal(t.giai[0].soLuong, 1); assert.equal(t.ketQua.length, 1);
});
