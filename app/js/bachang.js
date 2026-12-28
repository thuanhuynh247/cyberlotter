// Bingo ba chặng cho đông người: một thẻ chơi suốt một lượt gọi, trao quà lần lượt cho người đủ một hàng, đủ hai hàng rồi kín thẻ.
// App tự chốt người trúng sau mỗi số nên không ai phải mang thẻ lên kiểm. Kèm quay đại trà từ chính số thẻ. Không đụng tới giao diện.
import { banDoNguoi, tenDu, daTrung, ngauNhien, soCuoi } from './core.js';
import { CO, boThe, theSo, theThamGia, duongThang, xet, xaoTron, daRaSet, maySoCua } from './bingo.js';

export const CHANG = {
  1: { ten: 'Chặng một', luat: 1, ngan: 'Một hàng', du: 'đủ một hàng ngang, dọc hoặc chéo' },
  2: { ten: 'Chặng hai', luat: 2, ngan: 'Hai hàng', du: 'đủ hai hàng ngang, dọc hoặc chéo' },
  3: { ten: 'Chặng ba', luat: 'kin', ngan: 'Kín thẻ', du: 'khoanh kín cả thẻ' },
};
export const laChang = (tt) => tt.choi === 'bingo' && tt.bingo.luat === 'chang';
/** Trúng ở đâu, để ghi vào danh sách và biên bản. */
export const nhanChang = (k) => (k ? CHANG[k].ngan : 'Quay đại trà');

/** Xếp quà vào chặng cho những món chưa xếp: món nhiều suất đem quay đại trà, còn lại nhỏ trước lớn sau. */
export function xepChang(giai) {
  const chua = giai.filter((g) => ![0, 1, 2, 3].includes(g.chang)); if (!chua.length) return;
  const it = chua.filter((g) => g.soLuong <= 40), n = it.length;
  chua.forEach((g) => { g.chang = 0; });
  it.forEach((g, i) => { g.chang = n === 1 ? 3 : n === 2 ? 2 + i : 1 + Math.floor((i * 3) / n); });
}
const con = (tt, g) => Math.max(0, g.soLuong - daTrung(tt, g.id));
export const suatChang = (tt, k) => tt.giai.reduce((t, g) => t + (g.chang === k ? g.soLuong : 0), 0);
export const conChang = (tt, k) => tt.giai.reduce((t, g) => t + (g.chang === k ? con(tt, g) : 0), 0);
/** Chặng đang chơi: 1, 2, 3; bằng 4 khi đã xong cả ba. Chặng đã qua không mở lại dù có thêm quà. */
export function changDang(tt) { let k = tt.bingo.dang || 1; while (k < 4 && !conChang(tt, k)) k++; return k; }
/** Quà để quay đại trà: món xếp vào đại trà, và suất còn thừa của chặng đã qua. */
export function daiTra(tt) { const k = changDang(tt); return tt.giai.filter((g) => !g.chang || g.chang < k).map((g) => ({ g, con: con(tt, g) })).filter((x) => x.con > 0); }
export const daiTraCon = (tt) => daiTra(tt).reduce((t, x) => t + x.con, 0);

const lanRa = (b) => { const l = new Uint8Array(76); b.ra.forEach((x, i) => { l[x.so] = i + 1; }); return l; };
/** Lượt gọi mà thẻ đủ điều kiện, 0 là chưa đủ. */
export function luotDu(o, lan, luat) {
  if (luat === 'kin') { let m = 0; for (const x of o) { if (!x) continue; if (!lan[x]) return 0; if (lan[x] > m) m = lan[x]; } return m; }
  let a = 0, b = 0; // hai đường xong sớm nhất
  for (const d of duongThang(Math.sqrt(o.length))) {
    let m = 0; for (const i of d) { const x = o[i]; if (!x) continue; if (!lan[x]) { m = 0; break; } if (lan[x] > m) m = lan[x]; }
    if (!m) continue; if (!a || m < a) { b = a; a = m; } else if (!b || m < b) b = m;
  }
  return luat === 2 ? b : a;
}
function quaCuaChang(tt, k, lay) {
  const ds = tt.giai.filter((g) => g.chang === k && con(tt, g) > 0); if (!ds.length) return null;
  if (tt.bingo.cachTrao === 'nho') return ds[0];
  if (tt.bingo.cachTrao !== 'boc') return ds.at(-1);
  let i = ngauNhien(ds.reduce((t, g) => t + con(tt, g), 0), lay);
  for (const g of ds) { if (i < con(tt, g)) return g; i -= con(tt, g); }
  return null;
}
const daTrungChang = (b) => new Set(b.trao.filter((x) => x.van === b.van && x.chang).map((x) => x.so));

/**
 * Chốt người trúng của chặng đang chơi sau khi có số mới. Ghi thẳng vào bingo.trao, bingo.hoa.
 * Trả về { chang, trung: [lần trao], hoa: {luot, so:[thẻ cùng đủ], suat} | null, het: chặng đã đủ người } hoặc null nếu không có ai.
 */
export function chot(tt, lay) {
  const b = tt.bingo, k = changDang(tt); b.dang = k; if (k > 3) return null;
  const lan = lanRa(b), da = daTrungChang(b), nhom = new Map();
  for (const [so, o] of boThe(tt)) { if (da.has(so)) continue; const l = luotDu(o, lan, CHANG[k].luat); if (l) { if (!nhom.has(l)) nhom.set(l, []); nhom.get(l).push(so); } }
  if (!nhom.size) return null;
  const ten = banDoNguoi(tt), luc = new Date().toISOString(), trung = []; let hoa = null;
  for (const l of [...nhom.keys()].sort((x, y) => x - y)) {
    const suat = conChang(tt, k); if (!suat) break;
    const ds = nhom.get(l), thu = ds.length > 1 ? xaoTron(ds, lay) : ds;
    if (ds.length > suat) { hoa = { van: b.van, chang: k, luot: l, so: [...ds], suat }; b.hoa.push(hoa); }
    for (const so of thu.slice(0, suat)) { const g = quaCuaChang(tt, k, lay), t = { so, giaiId: g.id, ten: tenDu(ten.get(so)), luot: l, van: b.van, luc, chang: k }; b.trao.push(t); trung.push(t); }
  }
  b.dang = changDang(tt);
  return { chang: k, trung, hoa, het: b.dang > k };
}

/** Quay đại trà: bốc n thẻ khác nhau cho một món, bỏ những thẻ đã trúng phần nào rồi. */
export function quayDaiTra(tt, giaiId, n, lay) {
  const b = tt.bingo, g = daiTra(tt).find((x) => x.g.id === giaiId); if (!g) return null;
  const da = new Set(b.trao.map((x) => x.so)), ds = theThamGia(tt).filter((so) => !da.has(so)), sl = Math.min(n, g.con, ds.length); if (!(sl > 0)) return null;
  for (let i = 0; i < sl; i++) { const j = i + ngauNhien(ds.length - i, lay); [ds[i], ds[j]] = [ds[j], ds[i]]; }
  const ten = banDoNguoi(tt), luc = new Date().toISOString(), dot = b.trao.reduce((m, x) => Math.max(m, x.dot || 0), 0) + 1;
  const trung = ds.slice(0, sl).sort((x, y) => x - y).map((so) => ({ so, giaiId, ten: tenDu(ten.get(so)), luot: b.ra.length, van: b.van, luc, chang: 0, dot }));
  b.trao.push(...trung);
  return { dot, g: g.g, trung, thieu: Math.min(n, g.con) - sl };
}

/** Báo vắng mặt. Chặng vừa xong mà chưa gọi thêm số nào, hoặc chặng ba, thì mở lại để người khác nhận. Trả về true nếu đã mở lại. */
export function baoVang(tt, t) {
  const b = tt.bingo; t.vang = true;
  if (!t.chang || t.van !== b.van || t.chang >= changDang(tt)) return false;
  if (t.chang !== 3 && b.trao.some((x) => x.van === b.van && x.chang > t.chang)) return false;
  if (t.chang !== 3 && b.ra.length > Math.max(...b.trao.filter((x) => x.van === b.van && x.chang === t.chang).map((x) => x.luot))) return false;
  b.dang = t.chang; return true;
}
/** Người báo vắng quay lại nhận: chỉ được khi suất đó chưa có người thay. */
export function boVang(tt, t) { const g = tt.giai.find((x) => x.id === t.giaiId); if (!g || !con(tt, g)) return false; t.vang = false; tt.bingo.dang = changDang(tt); return true; }

/** Số đếm trên sân khấu: thẻ đang Reach của chặng này, đã trúng bao nhiêu trên bao nhiêu suất của từng chặng. */
export function soatChang(tt) {
  const b = tt.bingo, k = changDang(tt), cac = [1, 2, 3].map((c) => { const suat = suatChang(tt, c); return { k: c, suat, da: suat - conChang(tt, c) }; });
  let reach = 0;
  if (k < 4) { const ra = daRaSet(b), da = daTrungChang(b); for (const [so, o] of boThe(tt)) if (!da.has(so) && xet(o, ra, CHANG[k].luat).cho.length) reach++; }
  return { k, reach, cac };
}
/** Tra một thẻ: đủ từng chặng ở số thứ mấy, đã trúng gì, còn thiếu gì ở chặng đang chơi. */
export function traThe(tt, so) {
  if (!Number.isInteger(so) || so < tt.ve.tuSo || so > soCuoi(tt.ve)) return { loi: 'khong-co' };
  const b = tt.bingo, o = theSo(b, so), lan = lanRa(b), k = changDang(tt), luat = k < 4 ? CHANG[k].luat : 'kin';
  return { so, o, k, ...xet(o, daRaSet(b), luat), du: [1, 2, 3].map((c) => luotDu(o, lan, CHANG[c].luat)), nhan: b.trao.filter((x) => x.so === so && x.van === b.van), chuaPhat: !boThe(tt).has(so), loi: '' };
}

// ---- ước lượng ----
export const GIAY_SO = 20, GIAY_CONG_BO = 40, GIAY_DAI_TRA = 90;
/** Chơi thử nhiều lần trên chính bộ thẻ này: mỗi chặng người đầu và người cuối trúng ở số thứ mấy, có bao nhiêu thẻ tranh suất cuối. */
export function uocChang(tt, lanThu) {
  const b = tt.bingo, the = [...boThe(tt).values()], n = the.length, { tong } = CO[b.co], suat = [1, 2, 3].map((k) => suatChang(tt, k)), soDaiTra = tt.giai.filter((g) => g.chang === 0).length;
  if (!n || !suat.some(Boolean)) return null;
  const T = lanThu || Math.max(15, Math.min(160, Math.round(60000 / n))), lay = maySoCua(`${b.hat}:thu3`), day = Array.from({ length: tong }, (_, i) => i + 1), lan = new Uint8Array(76), kq = [1, 2, 3].map(() => ({ dau: [], cuoi: [], hoa: [], man: [] }));
  for (let t = 0; t < T; t++) {
    xaoTron(day, lay).forEach((so, i) => { lan[so] = i + 1; });
    const roi = new Uint8Array(n); let tu = 0;
    for (let c = 0; c < 3; c++) {
      const s = Math.min(suat[c], n); if (!s) continue;
      const xep = []; for (let i = 0; i < n; i++) if (!roi[i]) xep.push([Math.max(tu + 1, luotDu(the[i], lan, CHANG[c + 1].luat)), i]);
      xep.sort((x, y) => x[0] - y[0]); if (!xep.length) continue; // hai thẻ cùng lượt thì thẻ nào trước cũng như nhau vì bộ số đã ngẫu nhiên
      const l = xep[Math.min(s, xep.length) - 1][0], truoc = xep.filter((x) => x[0] < l).length, cung = xep.filter((x) => x[0] === l).length;
      kq[c].dau.push(xep[0][0]); kq[c].cuoi.push(l); kq[c].hoa.push(cung > s - truoc ? cung : 0); kq[c].man.push(new Set(xep.slice(0, s).map((x) => x[0])).size);
      for (const [, i] of xep.slice(0, s)) roi[i] = 1; tu = l;
    }
  }
  const giua = (a) => (a.length ? a.sort((x, y) => x - y)[a.length >> 1] : 0), cac = kq.map((q, c) => ({ k: c + 1, suat: suat[c], dau: giua(q.dau), cuoi: giua(q.cuoi), hoa: giua(q.hoa), man: giua(q.man) }));
  const cuoi = Math.max(...cac.map((x) => x.cuoi)), man = cac.reduce((t, x) => t + x.man, 0);
  return { nguoi: n, qua: suat.reduce((t, x) => t + x, 0), daiTra: suatChang(tt, 0), cac, cuoi, phut: Math.max(1, Math.round((cuoi * GIAY_SO + man * GIAY_CONG_BO + soDaiTra * GIAY_DAI_TRA) / 60)) };
}

/** Bảng người trúng, bỏ người vắng: gom theo bộ phận nếu danh sách có bộ phận. Trả về [[bộ phận, [lần trao]]]. */
export function theoBoPhan(tt) {
  const bp = new Map(tt.nguoi.map((x) => [x[0], (x[2] || '').trim()])), co = tt.nguoi.some((x) => (x[2] || '').trim()), nhom = new Map();
  for (const t of tt.bingo.trao) { if (t.vang) continue; const k = co ? bp.get(t.so) || 'Chưa ghi bộ phận' : ''; if (!nhom.has(k)) nhom.set(k, []); nhom.get(k).push(t); }
  return [...nhom].sort((x, y) => x[0].localeCompare(y[0], 'vi', { numeric: true })).map(([k, ds]) => [k, ds.sort((x, y) => x.so - y.so || x.van - y.van)]);
}
