import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../app/js/core.js';
import * as B from '../app/js/bingo.js';
import * as K from '../app/js/bachang.js';

const QUA = [['nho', 200, 0], ['kk', 6, 1], ['ba', 4, 1], ['nhi', 15, 2], ['nhat', 5, 2], ['tulanh', 18, 3], ['xemay', 2, 3]];
const moi = (so = 5000, them = {}) => { const tt = C.trangThaiMoi(new Date(2027, 0, 10)); tt.choi = 'bingo'; Object.assign(tt.ve, { tuSo: 1, soLuong: so }); tt.giai = QUA.map(([id, soLuong, chang]) => ({ id, ten: id, soLuong, hienVat: '', anh: '', nguon: '', chang })); Object.assign(tt.bingo, { hat: '0123456789abcdef', luat: 'chang', ...them }); return tt; };
const may = (hat) => B.maySoCua(hat); // máy số lặp lại được cho kiểm thử
const goi = (tt, lay) => { const so = B.goiSo(tt, lay); tt.bingo.ra.push({ so, luc: '' }); return K.chot(tt, lay); };

test('lượt đủ một hàng, hai hàng, kín thẻ khớp với dò từng số', () => {
  const tt = moi(300), lay = may('a'), dau = new Map();
  for (let i = 1; i <= 75; i++) { tt.bingo.ra.push({ so: B.goiSo(tt, lay), luc: '' }); const ra = B.daRaSet(tt.bingo); for (const [so, o] of B.boThe(tt)) for (const l of [1, 2, 'kin']) if (!dau.has(`${so}|${l}`) && B.xet(o, ra, l).trung) dau.set(`${so}|${l}`, i); }
  for (let so = 1; so <= 300; so++) assert.deepEqual(K.traThe(tt, so).du, [1, 2, 'kin'].map((l) => dau.get(`${so}|${l}`)));
});
test('5.000 thẻ chơi trọn ba chặng: đủ suất, không ai trúng hai chặng, đủ trước nhận trước, bốc thăm đúng nhóm hòa', () => {
  for (let v = 0; v < 6; v++) {
    const tt = moi(), lay = may(`van${v}`), nhat = []; let truoc = 1;
    while (K.changDang(tt) < 4) { const k = goi(tt, lay); assert.ok(tt.bingo.ra.length <= 75); if (k) { nhat.push(k); assert.ok(k.chang >= truoc); truoc = k.chang; } }
    const tr = tt.bingo.trao; assert.equal(tr.length, 50); assert.equal(new Set(tr.map((x) => x.so)).size, 50);
    for (const [id, sl, c] of QUA) { const ds = tr.filter((x) => x.giaiId === id); assert.equal(ds.length, c ? sl : 0); assert.ok(ds.every((x) => x.chang === c)); }
    // người trúng cuối của chặng không đủ muộn hơn bất kỳ ai bị bỏ sót
    for (const c of [1, 2, 3]) {
      const ds = tr.filter((x) => x.chang === c), cuoi = Math.max(...ds.map((x) => x.luot)), da = new Set(tr.filter((x) => x.chang <= c).map((x) => x.so)), lan = new Uint8Array(76); tt.bingo.ra.forEach((x, i) => { lan[x.so] = i + 1; });
      for (const [so, o] of B.boThe(tt)) if (!da.has(so)) { const l = K.luotDu(o, lan, K.CHANG[c].luat); assert.ok(!l || l >= cuoi, `thẻ ${so} đủ chặng ${c} ở số ${l} mà không được nhận, người cuối ở số ${cuoi}`); if (l === cuoi) assert.ok(tt.bingo.hoa.some((h) => h.chang === c && h.so.includes(so))); }
      for (const x of ds) assert.equal(K.traThe(tt, x.so).du[c - 1], x.luot);
    }
    for (const h of tt.bingo.hoa) assert.equal(tr.filter((x) => x.chang === h.chang && h.so.includes(x.so)).length, h.suat);
    // lớn trước: xe máy về tay người kín thẻ sớm nhất
    assert.equal(tr.find((x) => x.giaiId === 'xemay').luot, Math.min(...tr.filter((x) => x.chang === 3).map((x) => x.luot)));
    assert.deepEqual(C.lamSach(JSON.parse(JSON.stringify(tt))), tt, 'lưu rồi mở lại không mất gì');
  }
});
test('bốc thăm khi hòa: thẻ nào trong nhóm cũng có cơ hội như nhau', () => {
  const lay = may('thu'), goc = moi(5000); let k = null; while (!k?.hoa) { k = goi(goc, lay); assert.ok(goc.bingo.ra.length < 75); }
  const nen = structuredClone(goc); nen.bingo.trao = nen.bingo.trao.filter((x) => !k.trung.includes(goc.bingo.trao.find((y) => y.so === x.so))); nen.bingo.hoa.pop(); nen.bingo.dang = k.chang;
  const N = 3000, dem = new Map(k.hoa.so.map((s) => [s, 0]));
  for (let i = 0; i < N; i++) { const tt = structuredClone(nen); for (const t of K.chot(tt).trung) if (dem.has(t.so)) dem.set(t.so, dem.get(t.so) + 1); }
  const mong = N * k.hoa.suat / k.hoa.so.length; for (const [so, n] of dem) assert.ok(Math.abs(n - mong) < 5 * Math.sqrt(mong), `thẻ ${so}: ${n}, đúng ra khoảng ${mong}`);
});
test('quay đại trà: không trùng, bỏ thẻ đã trúng và thẻ chưa phát, thẻ trúng đại trà vẫn chơi tiếp các chặng', () => {
  const tt = moi(1000), lay = may('dt'); tt.chuaBan = '1-100';
  while (K.changDang(tt) < 3) goi(tt, lay);
  const da = new Set(tt.bingo.trao.map((x) => x.so)); assert.equal(K.daiTraCon(tt), 200);
  const a = K.quayDaiTra(tt, 'nho', 150, lay), b = K.quayDaiTra(tt, 'nho', 999, lay); assert.deepEqual([a.trung.length, b.trung.length, a.dot, b.dot], [150, 50, 1, 2]); assert.equal(K.quayDaiTra(tt, 'nho', 5, lay), null); assert.equal(K.quayDaiTra(tt, 'xemay', 1, lay), null, 'quà của chặng chưa chơi thì không quay đại trà');
  const so = [...a.trung, ...b.trung].map((x) => x.so); assert.equal(new Set(so).size, 200); assert.ok(so.every((x) => !da.has(x) && x > 100));
  // cho mọi thẻ trúng đại trà: vẫn có người kín thẻ
  const dt = new Set(so); tt.chuaBan = Array.from({ length: 1000 }, (_, i) => i + 1).filter((x) => !dt.has(x)).join(','); while (K.changDang(tt) < 4) goi(tt, lay); assert.ok(tt.bingo.trao.some((x) => x.chang === 3 && dt.has(x.so)));
});
test('quay đại trà công bằng, thiếu người thì báo thiếu', () => {
  const dem = new Array(21).fill(0); for (let i = 0; i < 4000; i++) { const tt = moi(20); for (const t of K.quayDaiTra(tt, 'nho', 5).trung) dem[t.so]++; }
  for (let i = 1; i <= 20; i++) assert.ok(Math.abs(dem[i] - 1000) < 150, `thẻ ${i}: ${dem[i]}`);
  assert.deepEqual([K.quayDaiTra(moi(20), 'nho', 200).trung.length, K.quayDaiTra(moi(20), 'nho', 200).thieu], [20, 180]);
});
test('vắng mặt: chặng vừa xong thì người hòa được bốc lại, chặng đã qua thì suất sang quay đại trà', () => {
  const lay = may('vang'), tt = moi(); let k; do k = goi(tt, lay); while (!(k?.het && k.chang === 1 && k.hoa) && tt.bingo.ra.length < 75);
  assert.ok(k.het && k.hoa); const cho = k.hoa.so.filter((s) => !tt.bingo.trao.some((x) => x.so === s)), t = tt.bingo.trao.at(-1);
  assert.ok(K.baoVang(tt, t)); assert.equal(K.changDang(tt), 1); const thay = K.chot(tt, lay); assert.equal(thay.trung.length, 1); assert.ok(cho.includes(thay.trung[0].so)); assert.equal(thay.trung[0].giaiId, t.giaiId); assert.equal(K.changDang(tt), 2); assert.equal(K.boVang(tt, t), false, 'đã có người thay');
  goi(tt, lay); const cu = tt.bingo.trao.find((x) => x.chang === 1 && !x.vang); assert.equal(K.baoVang(tt, cu), false); assert.equal(K.changDang(tt), 2); assert.ok(K.daiTra(tt).some((x) => x.g.id === cu.giaiId && x.con === 1)); assert.ok(K.boVang(tt, cu)); assert.ok(!K.daiTra(tt).some((x) => x.g.id === cu.giaiId));
  while (K.changDang(tt) < 4) goi(tt, lay); const xe = tt.bingo.trao.find((x) => x.giaiId === 'xemay'); assert.ok(K.baoVang(tt, xe)); assert.equal(K.changDang(tt), 3); assert.equal(K.daiTra(tt).some((x) => x.g.id === 'xemay'), false);
});
test('thêm suất cho chặng đã qua không mở lại chặng đó', () => {
  const tt = moi(), lay = may('them'); while (K.changDang(tt) < 2) goi(tt, lay); goi(tt, lay); tt.giai.find((g) => g.id === 'kk').soLuong += 3; assert.equal(K.changDang(tt), 2); assert.equal(K.daiTra(tt).find((x) => x.g.id === 'kk').con, 3);
});
test('chặng không có quà thì bỏ qua; thẻ 3×3 và ván hai vẫn chạy', () => {
  const tt = moi(400, { co: 3 }), lay = may('ba'); tt.giai = tt.giai.filter((g) => g.chang !== 2); assert.equal(K.changDang(tt), 1); const ch = []; while (K.changDang(tt) < 4) { const k = goi(tt, lay); if (k) ch.push(k.chang); assert.ok(tt.bingo.ra.length <= 30); } assert.ok(!ch.includes(2)); assert.equal(K.suatChang(tt, 3), tt.bingo.trao.filter((x) => x.chang === 3).length);
  Object.assign(tt.bingo, { van: 2, ra: [], dang: 1 }); tt.giai[1].soLuong += 2; const k = (() => { let r; do r = goi(tt, lay); while (!r); return r; })(); assert.equal(k.chang, 1); assert.equal(k.trung[0].van, 2);
});
test('ước lượng khớp với chơi thật và đủ nhanh cho 5.000 thẻ', () => {
  const tt = moi(); let t = performance.now(); const u = K.uocChang(tt); assert.ok(performance.now() - t < 3000, `${performance.now() - t} ms`);
  const that = [[], [], []]; for (let v = 0; v < 25; v++) { const x = moi(), lay = may(`uoc${v}`); while (K.changDang(x) < 4) goi(x, lay); for (const c of [1, 2, 3]) that[c - 1].push(Math.max(...x.bingo.trao.filter((y) => y.chang === c).map((y) => y.luot))); }
  that.forEach((a, i) => { a.sort((x, y) => x - y); assert.ok(Math.abs(a[12] - u.cac[i].cuoi) <= 2, `chặng ${i + 1}: ước ${u.cac[i].cuoi}, chơi ${a[12]}`); });
  t = performance.now(); const x = moi(10000), lay = may('nhanh'); for (let i = 0; i < 40; i++) goi(x, lay); assert.ok(performance.now() - t < 6000);
});
test('tự xếp quà vào chặng: nhiều suất đem quay đại trà, món lớn nhất ở chặng ba', () => {
  const g = [['a', 300], ['b', 10], ['c', 5], ['d', 3], ['e', 2], ['f', 1], ['g', 1]].map(([id, soLuong]) => ({ id, soLuong })); K.xepChang(g); assert.deepEqual(g.map((x) => x.chang), [0, 1, 1, 2, 2, 3, 3]);
  g.push({ id: 'h', soLuong: 1 }); K.xepChang(g); assert.equal(g.at(-1).chang, 3); assert.equal(g[1].chang, 1);
});
test('chia tập in: đủ thẻ, không trùng, tối đa 100 tờ, theo bộ phận khi danh sách xếp liền', () => {
  const ve = { tuSo: 1, soLuong: 5000 }, a = C.chiaTap(ve, 4); assert.equal(a.length, 13); assert.equal(a.reduce((t, x) => t + x.sl, 0), 5000); assert.ok(a.every((x) => x.to <= 100)); assert.equal(a.reduce((t, x) => t + x.to, 0), 1250); a.reduce((n, x) => { assert.equal(x.tu, n); return n + x.sl; }, 1);
  const nguoi = Array.from({ length: 5000 }, (_, i) => [i + 1, `N${i}`, `Xưởng ${1 + Math.floor(i / 625)}`]), b = C.chiaTap(ve, 4, nguoi); assert.equal(b.length, 16); assert.deepEqual(b.slice(0, 2).map((x) => [x.tu, x.sl, x.ten]), [[1, 400, 'Xưởng 1'], [401, 225, 'Xưởng 1']]); assert.equal(b.reduce((t, x) => t + x.sl, 0), 5000);
  assert.equal(C.chiaTap(ve, 4, nguoi.map((x, i) => [x[0], x[1], `X${i % 8}`])).length, 13, 'bộ phận xen kẽ thì chia theo số'); assert.deepEqual(C.chiaTap({ tuSo: 1000, soLuong: 100 }, 5), [{ tu: 1000, sl: 100, to: 20, ten: '' }]);
});
test('danh sách phát quà gom theo bộ phận, bỏ người vắng', () => {
  const tt = moi(40); tt.nguoi = Array.from({ length: 40 }, (_, i) => [i + 1, `Người ${i + 1}`, i < 38 ? `Xưởng ${[10, 2][i % 2]}` : '']); K.quayDaiTra(tt, 'nho', 40); tt.bingo.trao[0].vang = true;
  const p = K.theoBoPhan(tt); assert.deepEqual(p.map((x) => x[0]), ['Chưa ghi bộ phận', 'Xưởng 2', 'Xưởng 10']); assert.equal(p.reduce((t, x) => t + x[1].length, 0), 39); assert.equal(tt.bingo.trao[5].ten, `Người 6, Xưởng 2`);
});
