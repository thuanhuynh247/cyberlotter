import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../app/js/core.js';
import * as B from '../app/js/bingo.js';

const moi = (so = 100, them = {}) => { const tt = C.trangThaiMoi(new Date(2027, 0, 10)); tt.choi = 'bingo'; Object.assign(tt.ve, { tuSo: 1, soLuong: so }); Object.assign(tt.bingo, { hat: '0123456789abcdef', ...them }); return tt; };

test('thẻ 5×5 đúng luật: mỗi cột 15 số, không lặp, giữa là FREE', () => {
  const tt = moi();
  for (let so = 1; so <= 400; so++) {
    const o = B.theSo(tt.bingo, so);
    assert.equal(o.length, 25); assert.equal(o[12], 0); assert.equal(new Set(o).size, 25);
    o.forEach((x, i) => { if (x) assert.equal(B.cotCua(5, x), i % 5); });
  }
});
test('thẻ 3×3 cho bé: số từ 1 đến 30', () => {
  const tt = moi(10, { co: 3 });
  for (let so = 1; so <= 300; so++) { const o = B.theSo(tt.bingo, so); assert.equal(o.length, 9); assert.equal(o[4], 0); assert.equal(new Set(o).size, 9); o.forEach((x, i) => { if (x) assert.equal(B.cotCua(3, x), i % 3); }); }
});
test('in lại ra đúng thẻ cũ; khác số thẻ, khác ván, khác bộ thì khác thẻ', () => {
  const b = moi().bingo, a = B.theSo(b, 7).join();
  assert.equal(B.theSo({ ...b }, 7).join(), a);
  assert.equal(a, '10,25,38,49,70,6,29,35,50,71,2,16,0,48,62,9,26,45,59,66,13,23,42,60,74', 'đổi cách sinh thẻ thì thẻ đã in ở bản trước sẽ sai: không được đổi');
  assert.notEqual(B.theSo(b, 8).join(), a); assert.notEqual(B.theSo(b, 7, 2).join(), a); assert.notEqual(B.theSo({ ...b, hat: 'ffffffffffffffff' }, 7).join(), a);
  const bo = new Set(); for (let i = 1; i <= 10000; i++) bo.add(B.theSo(b, i).join()); assert.equal(bo.size, 10000);
});
test('mỗi số xuất hiện đều trên các thẻ', () => {
  const b = moi().bingo, dem = new Array(76).fill(0), N = 6000;
  for (let i = 1; i <= N; i++) for (const x of B.theSo(b, i)) dem[x]++;
  for (let x = 1; x <= 75; x++) { const mong = N * (B.cotCua(5, x) === 2 ? 4 : 5) / 15; assert.ok(Math.abs(dem[x] - mong) < mong * .1, `số ${x}: ${dem[x]} so với ${mong}`); }
});

const O = [1, 16, 31, 46, 61, 2, 17, 32, 47, 62, 3, 18, 0, 48, 63, 4, 19, 33, 49, 64, 5, 20, 34, 50, 65];
test('12 đường: 5 hàng, 5 cột, 2 chéo', () => { assert.equal(B.duongThang(5).length, 12); assert.equal(B.duongThang(3).length, 8); });
test('hàng ngang, dọc, chéo đều là Bingo; hàng qua ô FREE chỉ cần 4 số', () => {
  assert.ok(B.xet(O, new Set([1, 16, 31, 46, 61]), 1).trung);
  assert.ok(B.xet(O, new Set([1, 2, 3, 4, 5]), 1).trung);
  assert.ok(B.xet(O, new Set([3, 18, 48, 63]), 1).trung);
  assert.ok(B.xet(O, new Set([1, 17, 49, 65]), 1).trung);
  assert.ok(B.xet(O, new Set([61, 47, 19, 5]), 1).trung);
  assert.ok(!B.xet(O, new Set([1, 16, 31, 46]), 1).trung);
});
test('Reach: đúng số còn thiếu', () => {
  const k = B.xet(O, new Set([1, 16, 31, 46, 17, 49]), 1); assert.deepEqual([k.trung, k.cho.sort((a, b) => a - b)], [false, [61, 65]]);
  assert.deepEqual(B.xet(O, new Set([1, 2]), 1).cho, []);
});
test('luật hai hàng và kín thẻ', () => {
  const mot = new Set([1, 16, 31, 46, 61]); assert.ok(!B.xet(O, mot, 2).trung); assert.deepEqual(B.xet(O, mot, 2).cho, []);
  assert.deepEqual(B.xet(O, new Set([...mot, 17, 49]), 2).cho, [65]); assert.ok(B.xet(O, new Set([...mot, 17, 49, 65]), 2).trung);
  // một số hoàn thành hai đường cùng lúc
  assert.deepEqual(B.xet(O, new Set([16, 31, 46, 61, 2, 3, 4, 5]), 2).cho, [1]);
  const gan = new Set(O.filter((x) => x && x !== 50)); assert.deepEqual(B.xet(O, gan, 'kin').cho, [50]); gan.add(50); assert.ok(B.xet(O, gan, 'kin').trung);
});

test('gọi số: đủ 75 số, không lặp', () => {
  const tt = moi(); const ra = [];
  for (let i = 0; i < 75; i++) { const so = B.goiSo(tt); ra.push(so); tt.bingo.ra.push({ so, luc: '' }); }
  assert.equal(new Set(ra).size, 75); assert.ok(Math.min(...ra) === 1 && Math.max(...ra) === 75); assert.equal(B.goiSo(tt), 0);
});
test('soát toàn bộ thẻ khớp với kiểm từng thẻ; bỏ thẻ chưa phát và thẻ đã nhận quà', () => {
  const tt = moi(120); tt.chuaBan = '1-20';
  for (let i = 0; i < 26; i++) tt.bingo.ra.push({ so: B.goiSo(tt), luc: '' });
  const s = B.soat(tt), tay = []; for (let i = 21; i <= 120; i++) if (B.kiemThe(tt, i).trung) tay.push(i);
  assert.deepEqual(s.bingo, tay); assert.ok(tay.length > 0); assert.ok(s.reach.length > 0); assert.ok(s.reach.every((x) => B.kiemThe(tt, x).cho.length));
  tt.bingo.trao.push({ so: tay[0], giaiId: 'nhat', ten: '', luot: 26, van: 1, luc: '' });
  assert.deepEqual(B.soat(tt).bingo, tay.slice(1)); assert.ok(B.kiemThe(tt, tay[0]).nhan); assert.ok(B.kiemThe(tt, 5).chuaPhat); assert.equal(B.kiemThe(tt, 121).loi, 'khong-co');
});
test('ván sau: thẻ mới, người đã nhận quà chơi lại được', () => {
  const tt = moi(30); const o1 = B.theSo(tt.bingo, 3).join(); tt.bingo.trao.push({ so: 3, giaiId: 'kk', ten: '', luot: 9, van: 1, luc: '' });
  tt.bingo.van = 2; assert.notEqual(B.boThe(tt).get(3).join(), o1); assert.equal(B.daNhan(tt.bingo, 3), null);
});
test('trao quà theo thứ tự lớn trước, nhỏ trước, bốc thăm', () => {
  const tt = moi(); assert.equal(B.quaKeTiep(tt).id, 'nhat'); assert.equal(B.quaCon(tt), 11);
  tt.bingo.trao.push({ so: 1, giaiId: 'nhat', van: 1 }); assert.equal(B.quaKeTiep(tt).id, 'nhi');
  tt.bingo.cachTrao = 'nho'; assert.equal(B.quaKeTiep(tt).id, 'kk'); tt.bingo.cachTrao = 'boc'; assert.equal(B.quaKeTiep(tt), null);
  const dem = {}; for (let i = 0; i < 4000; i++) { const g = B.bocQua(tt).id; dem[g] = (dem[g] || 0) + 1; }
  assert.equal(dem.nhat, undefined); assert.ok(dem.kk > 1800 && dem.kk < 2200, `kk ${dem.kk}`);
  assert.equal(C.daTrung(tt, 'nhat'), 1); assert.equal(C.daQuay(tt), 1); assert.ok(C.daChoi(tt));
});
test('ước lượng khớp số liệu các nơi tổ chức ở Nhật: 100 thẻ thì người đầu khoảng số thứ 16, người thứ 20 khoảng số thứ 33', () => {
  const [a, b, c, d] = B.uocLuong(moi(100), [1, 3, 10, 20], 1500);
  assert.ok(Math.abs(a - 16) <= 2, `đầu ${a}`); assert.ok(Math.abs(b - 21) <= 2, `thứ ba ${b}`); assert.ok(Math.abs(c - 28) <= 2, `thứ mười ${c}`); assert.ok(Math.abs(d - 33) <= 2, `thứ hai mươi ${d}`);
  const [e, f] = B.uocLuong(moi(30), [1, 10], 1500); assert.ok(Math.abs(e - 21) <= 2, `30 người, đầu ${e}`); assert.ok(Math.abs(f - 37) <= 3, `30 người, thứ mười ${f}`);
});
test('ước lượng bộ lớn vẫn nhanh', () => { const t = performance.now(); B.duKien(moi(10000)); assert.ok(performance.now() - t < 2500); });
test('làm sạch: tệp hỏng không làm sập, tệp cũ vẫn là quay số', () => {
  const cu = C.lamSach({ ve: { soLuong: 50 }, giai: [], ketQua: [{ so: 1003, giaiId: 'a' }] }); assert.equal(cu.choi, 'quay'); assert.equal(cu.ketQua.length, 1); assert.match(cu.bingo.hat, /^[a-f0-9]{16}$/);
  const x = C.lamSach({ choi: 'bingo', ve: {}, bingo: { hat: 'xx', co: 9, luat: 'gian', mau: '<b>', moiTo: 99, ra: [{ so: 5 }, { so: 5 }, { so: 900 }, null], trao: [{ so: 1, giaiId: '"><' }, 4] } });
  assert.equal(x.choi, 'bingo'); assert.deepEqual([x.bingo.co, x.bingo.luat, x.bingo.mau, x.bingo.moiTo, x.bingo.ra.length, x.bingo.trao.length, x.bingo.trao[0].giaiId], [5, 1, 'mattroi', 4, 1, 1, '']);
  const y = moi(); y.bingo.ra.push({ so: 9, luc: 'a' }); assert.deepEqual(C.lamSach(JSON.parse(JSON.stringify(y))), y);
});
test('khổ thẻ nằm gọn trong A4', () => { for (const n of B.MOI_TO_THE) { const g = B.khoThe(n); assert.equal(g.o.length, n); for (const p of g.o) assert.ok(p.x + g.rong <= g.rongTo - 8.9 && p.y + g.cao <= g.caoTo - 8.9); } });
