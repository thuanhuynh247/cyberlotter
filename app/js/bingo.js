// Bingo số kiểu Nhật (ビンゴ大会): sinh thẻ, dò Reach và Bingo, gọi số, trao quà, ước lượng thời gian. Không đụng tới giao diện.
// Thẻ được tính ra từ (mã bộ thẻ, ván, số thẻ) nên không phải lưu từng thẻ: in lại lúc nào cũng ra đúng thẻ cũ.
import { docDaySo, soCuoi, ngauNhien, soNguyen } from './core.js';

export const SO_VAN = 5;
export const CO = {
  5: { chu: 'BINGO', moiCot: 15, tong: 75, giua: 12, ten: '5 × 5' },
  3: { chu: 'VUI', moiCot: 10, tong: 30, giua: 4, ten: '3 × 3' },
};
export const LUAT = { 1: 'Một hàng', 2: 'Hai hàng', kin: 'Kín thẻ', chang: 'Ba chặng' }; // 'chang' chạy bằng bachang.js
export const DONG = 500; // từ chừng này thẻ thì nên chơi ba chặng
export const CACH_TRAO = { lon: 'Lớn trước', nho: 'Nhỏ trước', chon: 'Tự chọn', boc: 'Bốc thăm' };
export const MAU_THE = ['mattroi', 'songcham', 'anhdao', 'vuixuan', 'itmuc'];
export const MOI_TO_THE = [2, 4, 6];

export const maBo = () => [...crypto.getRandomValues(new Uint32Array(2))].map((x) => x.toString(16).padStart(8, '0')).join('');
export const bingoMoi = () => ({ hat: maBo(), co: 5, luat: 1, mau: 'mattroi', moiTo: 4, cachTrao: 'lon', tuGoi: false, hienReach: true, soVan: 1, van: 1, ra: [], cu: [], trao: [], dang: 1, hoa: [] });

const chuoi = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
export function lamSachBingo(b) {
  const m = bingoMoi();
  if (!b || typeof b !== 'object') return m;
  const co = b.co === 3 ? 3 : 5, tong = CO[co].tong, thay = new Set();
  const ra = (Array.isArray(b.ra) ? b.ra : []).filter((x) => Number.isInteger(x?.so) && x.so >= 1 && x.so <= tong && !thay.has(x.so) && thay.add(x.so)).map((x) => ({ so: x.so, luc: chuoi(x.luc, 40) }));
  const cu = (Array.isArray(b.cu) ? b.cu : []).slice(0, 40).map((v) => (Array.isArray(v) ? v.filter((x) => Number.isInteger(x) && x >= 1 && x <= 75).slice(0, 75) : []));
  const van = soNguyen(b.van, 1, 40, 1);
  return {
    hat: /^[a-f0-9]{16}$/.test(b.hat) ? b.hat : m.hat, co,
    luat: b.luat === 2 || b.luat === 'kin' || b.luat === 'chang' ? b.luat : 1, mau: MAU_THE.includes(b.mau) ? b.mau : m.mau,
    moiTo: MOI_TO_THE.includes(b.moiTo) ? b.moiTo : 4, cachTrao: CACH_TRAO[b.cachTrao] ? b.cachTrao : 'lon',
    tuGoi: b.tuGoi === true, hienReach: b.hienReach !== false, soVan: Math.max(van, soNguyen(b.soVan, 1, 40, 1)), van, ra, cu, dang: soNguyen(b.dang, 1, 4, 1),
    hoa: (Array.isArray(b.hoa) ? b.hoa : []).filter((x) => [1, 2, 3].includes(x?.chang) && Array.isArray(x.so)).slice(0, 200).map((x) => ({ van: soNguyen(x.van, 1, 40, 1), chang: x.chang, luot: soNguyen(x.luot, 0, 75, 0), so: x.so.filter(Number.isInteger).slice(0, 10000), suat: soNguyen(x.suat, 0, 10000, 0) })),
    trao: (Array.isArray(b.trao) ? b.trao : []).filter((x) => Number.isInteger(x?.so)).slice(0, 10000).map((x) => ({
      so: x.so, giaiId: chuoi(x.giaiId, 40).replace(/[^\w-]/g, ''), ten: chuoi(x.ten, 170), luot: soNguyen(x.luot, 0, 75, 0), van: soNguyen(x.van, 1, 40, 1), luc: chuoi(x.luc, 40),
      ...([0, 1, 2, 3].includes(x.chang) ? { chang: x.chang } : {}), ...(x.dot ? { dot: soNguyen(x.dot, 1, 999, 1) } : {}), ...(typeof x.vang === 'boolean' ? { vang: x.vang } : {}),
    })),
  };
}

// ---- sinh thẻ ----
function bam(s) { // băm chuỗi ra bốn số 32 bit (cyrb128)
  let a = 1779033703, b = 3144134277, c = 1013904242, d = 2773480762;
  for (let i = 0; i < s.length; i++) {
    const k = s.charCodeAt(i);
    a = b ^ Math.imul(a ^ k, 597399067); b = c ^ Math.imul(b ^ k, 2869860233); c = d ^ Math.imul(c ^ k, 951274213); d = a ^ Math.imul(d ^ k, 2716044179);
  }
  a = Math.imul(c ^ (a >>> 18), 597399067); b = Math.imul(d ^ (b >>> 22), 2869860233); c = Math.imul(a ^ (c >>> 17), 951274213); d = Math.imul(b ^ (d >>> 19), 2716044179);
  a ^= b ^ c ^ d; return [a >>> 0, (b ^ a) >>> 0, (c ^ a) >>> 0, (d ^ a) >>> 0];
}
export const maySoCua = (s) => sfc32(bam(s)); // bộ sinh số lặp lại được, chỉ dùng để sinh thẻ và chơi thử, không dùng để gọi số
function sfc32([a, b, c, d]) {
  const x = () => { a |= 0; b |= 0; c |= 0; d |= 0; const t = (((a + b) | 0) + d) | 0; d = (d + 1) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11); c = (c + t) | 0; return t >>> 0; };
  for (let i = 0; i < 15; i++) x();
  return x;
}
/** Các ô của một thẻ, đọc theo hàng từ trái sang; 0 là ô FREE ở giữa. */
export function theSo(bg, so, van = bg.van) {
  const { moiCot, giua } = CO[bg.co], n = bg.co, lay = sfc32(bam(`${bg.hat}:${n}:${van}:${so}`)), o = new Array(n * n);
  for (let c = 0; c < n; c++) {
    const day = Array.from({ length: moiCot }, (_, i) => c * moiCot + i + 1);
    for (let h = 0; h < n; h++) { const j = h + ngauNhien(moiCot - h, lay); [day[h], day[j]] = [day[j], day[h]]; o[h * n + c] = day[h]; }
  }
  o[giua] = 0;
  return o;
}
export const cotCua = (co, so) => Math.floor((so - 1) / CO[co].moiCot);
export const goiTen = (co, so) => `${CO[co].chu[cotCua(co, so)]} ${so}`;

// ---- hàng, cột, chéo ----
const nhoDuong = {};
export function duongThang(n) {
  if (nhoDuong[n]) return nhoDuong[n];
  const d = [], day = [...Array(n).keys()];
  for (const h of day) d.push(day.map((c) => h * n + c));
  for (const c of day) d.push(day.map((h) => h * n + c));
  d.push(day.map((i) => i * n + i), day.map((i) => i * n + n - 1 - i));
  return (nhoDuong[n] = d);
}
/**
 * Dò một thẻ. trung: đã Bingo. cho: những số mà chỉ cần gọi thêm một trong đó là Bingo (Reach).
 * xong: các đường đã đủ. gan: những số còn thiếu ở đường gần xong nhất.
 */
export function xet(o, daRa, luat) {
  const n = Math.sqrt(o.length), co = (x) => x === 0 || daRa.has(x), xong = [], thieuMot = new Map();
  const conThieu = o.filter((x) => !co(x));
  let gan = null;
  for (const d of duongThang(n)) {
    const t = d.filter((i) => !co(o[i])).map((i) => o[i]);
    if (!t.length) { xong.push(d); continue; }
    if (t.length === 1) thieuMot.set(t[0], (thieuMot.get(t[0]) || 0) + 1);
    if (!gan || t.length < gan.length) gan = t;
  }
  if (luat === 'kin') return { trung: !conThieu.length, cho: conThieu.length === 1 ? conThieu : [], xong, gan: conThieu };
  const trung = xong.length >= luat;
  return { trung, cho: trung ? [] : [...thieuMot].filter(([, k]) => xong.length + k >= luat).map(([x]) => x), xong, gan: trung ? [] : gan || [] };
}

// ---- toàn bộ thẻ đang chơi ----
export function theThamGia(tt) { // thẻ đã phát: bỏ thẻ chưa phát, và bỏ thẻ không tên nếu chỉ chơi theo danh sách
  const { so: chua } = docDaySo(tt.chuaBan, tt.ve), co = tt.chiCoTen && tt.nguoi?.length ? new Set(tt.nguoi.filter((x) => x[1]).map((x) => x[0])) : null, out = [];
  for (let n = tt.ve.tuSo; n <= soCuoi(tt.ve); n++) if (!chua.has(n) && (!co || co.has(n))) out.push(n);
  return out;
}
let nho = { khoa: '', the: null };
export function boThe(tt) {
  const { bingo: b, ve } = tt, khoa = `${b.hat}|${b.co}|${b.van}|${ve.tuSo}|${ve.soLuong}|${tt.chuaBan}|${tt.chiCoTen && tt.nguoi.filter((x) => x[1]).map((x) => x[0])}`;
  if (nho.khoa !== khoa) nho = { khoa, the: new Map(theThamGia(tt).map((so) => [so, theSo(b, so)])) };
  return nho.the;
}
export const daRaSet = (bg) => new Set(bg.ra.map((x) => x.so));
export const daNhan = (bg, so) => bg.trao.find((x) => x.so === so && x.van === bg.van && !x.vang) || null; // mỗi ván một thẻ nhận một phần
/** Các thẻ đang Reach và các thẻ đã Bingo mà chưa nhận quà. */
export function soat(tt, daRa = daRaSet(tt.bingo)) {
  const reach = [], bingo = [], nhan = new Set(tt.bingo.trao.filter((x) => x.van === tt.bingo.van).map((x) => x.so));
  for (const [so, o] of boThe(tt)) {
    if (nhan.has(so)) continue;
    const k = xet(o, daRa, tt.bingo.luat);
    if (k.trung) bingo.push(so); else if (k.cho.length) reach.push(so);
  }
  return { reach, bingo };
}
/** Kiểm một thẻ do người chơi mang lên. */
export function kiemThe(tt, so) {
  if (!Number.isInteger(so) || so < tt.ve.tuSo || so > soCuoi(tt.ve)) return { loi: 'khong-co' };
  const o = theSo(tt.bingo, so), k = xet(o, daRaSet(tt.bingo), tt.bingo.luat), nhan = daNhan(tt.bingo, so);
  return { so, o, ...k, nhan, chuaPhat: !boThe(tt).has(so), loi: '' };
}

// ---- gọi số, trao quà ----
export function goiSo(tt, lay) {
  const co = daRaSet(tt.bingo), con = [];
  for (let i = 1; i <= CO[tt.bingo.co].tong; i++) if (!co.has(i)) con.push(i);
  return con.length ? con[ngauNhien(con.length, lay)] : 0;
}
const daTraoGiai = (tt, id) => tt.bingo.trao.filter((x) => x.giaiId === id && !x.vang).length;
export const giaiCon = (tt) => tt.giai.map((g) => ({ g, con: g.soLuong - daTraoGiai(tt, g.id) })).filter((x) => x.con > 0);
export const quaCon = (tt) => giaiCon(tt).reduce((t, x) => t + x.con, 0);
/** Phần quà dành cho người Bingo kế tiếp. Danh sách giải xếp nhỏ trước, lớn sau. 'chon' và 'boc' thì chưa định trước. */
export function quaKeTiep(tt) {
  const con = giaiCon(tt);
  if (!con.length || tt.bingo.cachTrao === 'chon' || tt.bingo.cachTrao === 'boc') return null;
  return (tt.bingo.cachTrao === 'nho' ? con[0] : con.at(-1)).g;
}
export function bocQua(tt, lay) { // mỗi phần quà còn lại có cơ hội như nhau
  const con = giaiCon(tt), tong = con.reduce((t, x) => t + x.con, 0);
  if (!tong) return null;
  let k = ngauNhien(tong, lay);
  for (const x of con) { if (k < x.con) return x.g; k -= x.con; }
  return null;
}
export const xaoTron = (ds, lay) => { const a = [...ds]; for (let i = a.length - 1; i > 0; i--) { const j = ngauNhien(i + 1, lay); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---- ước lượng: chơi thử nhiều lần trên chính bộ thẻ này ----
export const GIAY_MOI_SO = 30, GIAY_MOI_QUA = 20;
/** Trả về lượt gọi (trung vị) mà người thứ k Bingo, với k trong ds. */
export function uocLuong(tt, ds, lan) {
  const { co, luat } = tt.bingo, { tong } = CO[co], the = [...boThe(tt).values()], n = the.length, duong = duongThang(co);
  if (!n) return ds.map(() => 0);
  const T = lan || Math.max(15, Math.min(160, Math.round(40000 / n))), kq = ds.map(() => []), lay = sfc32(bam(`${tt.bingo.hat}:thu`)), day = Array.from({ length: tong }, (_, i) => i + 1), luot = new Uint8Array(tong + 1), xongLuc = new Uint8Array(n);
  for (let t = 0; t < T; t++) {
    xaoTron(day, lay).forEach((so, i) => { luot[so] = i + 1; });
    for (let i = 0; i < n; i++) {
      const o = the[i]; let a = 99, b = 99, het = 0;
      if (luat === 'kin') { for (const x of o) if (luot[x] > het) het = luot[x]; xongLuc[i] = het; continue; }
      for (const d of duong) { let m = 0; for (const j of d) if (luot[o[j]] > m) m = luot[o[j]]; if (m < a) { b = a; a = m; } else if (m < b) b = m; }
      xongLuc[i] = luat === 2 ? b : a;
    }
    const xep = xongLuc.slice().sort();
    ds.forEach((k, q) => kq[q].push(xep[Math.min(k, n) - 1]));
  }
  return kq.map((x) => x.sort((p, q) => p - q)[T >> 1]);
}
export function duKien(tt) {
  const nguoi = boThe(tt).size, qua = tt.giai.reduce((t, g) => t + g.soLuong, 0);
  if (!nguoi || !qua) return null;
  const moiVan = Math.min(qua, nguoi), [dau, cuoi] = uocLuong(tt, [1, moiVan]);
  return { nguoi, qua, dau, cuoi, phut: Math.max(1, Math.round((cuoi * GIAY_MOI_SO + moiVan * GIAY_MOI_QUA) / 60)) };
}

// ---- tờ A4 cho thẻ (mm) ----
const LE = 9, KHE = 4;
export function khoThe(moiTo) {
  const k = { 2: { cot: 2, hang: 1, ngang: true }, 4: { cot: 2, hang: 2, ngang: false }, 6: { cot: 3, hang: 2, ngang: true } }[moiTo];
  const rongTo = k.ngang ? 297 : 210, caoTo = k.ngang ? 210 : 297, rong = (rongTo - 2 * LE - (k.cot - 1) * KHE) / k.cot, cao = (caoTo - 2 * LE - (k.hang - 1) * KHE) / k.hang, o = [];
  for (let h = 0; h < k.hang; h++) for (let c = 0; c < k.cot; c++) o.push({ x: LE + c * (rong + KHE), y: LE + h * (cao + KHE) });
  return { ...k, rongTo, caoTo, rong, cao, tiLe: rong / cao, o };
}
