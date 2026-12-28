// Phần tính toán thuần: số vé, xếp tờ A4, vé chưa bán, quay số. Không đụng tới giao diện.
import { bingoMoi, lamSachBingo } from './bingo.js';

const CAN = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'];
const CHI = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'];
export const canChi = (nam) => `${CAN[nam % 10]} ${CHI[nam % 12]}`;

// Từ tháng 3 trở đi thì cái Tết sắp tới là của năm sau.
export const namTet = (d = new Date()) => (d.getMonth() >= 2 ? d.getFullYear() + 1 : d.getFullYear());

export const SO_VE_TOI_DA = 10000;
export const SO_LON_NHAT = 999999;
export const SUAT_TOI_DA = 5000; // suất của một món quà

export function boVeMoi(d = new Date()) {
  const nam = namTet(d);
  return {
    loai: '',         // truong, congty, hoi: đổi vài chữ cho hợp đơn vị
    donVi: '',
    noiDung: 'Xổ số vui xuân',
    dongPhu: `${canChi(nam)} ${nam}`,
    donGia: 5000,
    tuSo: 1000,
    soLuong: 100,
    ghiChu: '',
    mau: 'nhungdo',
    moiTo: 5,
    xepChong: true,
    cuong: true,
    dongTen: true,
    logo: '',
    hinhGiai: true,   // in hình phần thưởng lên các mẫu vé có ảnh
    anhNen: '',       // mẫu Ảnh công ty: 'anh:<tệp>'
    anhTiLe: 1.78,    // rộng / cao của ảnh nền
    anhY: 50,         // phần ảnh được giữ lại khi cắt cho vừa vé, 0 trên, 100 dưới
    toi: 65,          // độ phủ tối phía sau chữ
    anChu: false,     // ảnh đã có chữ sẵn thì chỉ in giá và số
  };
}

export const giaiMacDinh = () => [
  { id: 'kk', ten: 'Giải Khuyến khích', soLuong: 5, hienVat: '', anh: '', nguon: '' },
  { id: 'ba', ten: 'Giải Ba', soLuong: 3, hienVat: '', anh: '', nguon: '' },
  { id: 'nhi', ten: 'Giải Nhì', soLuong: 2, hienVat: '', anh: '', nguon: '' },
  { id: 'nhat', ten: 'Giải Nhất', soLuong: 1, hienVat: '', anh: '', nguon: '' },
];

export const sanKhauMoi = () => ({ nen: 'do', anhNen: '', toi: 10, bay: true, tieuDe: true, ghiCong: true });
export const trangThaiMoi = (d) => ({ phienBan: 5, choi: 'quay', ve: boVeMoi(d), giai: giaiMacDinh(), chuaBan: '', ketQua: [], san: sanKhauMoi(), nguoi: [], chiCoTen: false, inTen: true, bingo: bingoMoi() });
export const laBingo = (tt) => tt.choi === 'bingo';

// Tham chiếu ảnh: 'san:xemay' là hình có sẵn, 'anh:<sha>.png' là ảnh người dùng đưa vào
export const MAU_ANH = /^anh:[a-f0-9]{32}\.(png|jpg|webp)$/;
const refAnh = (v) => (typeof v === 'string' && (MAU_ANH.test(v) || /^san:[a-z]{2,20}$/.test(v)) ? v : '');
const refRieng = (v) => (typeof v === 'string' && MAU_ANH.test(v) ? v : '');
const thuc = (v, min, max, md) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : md);

const chuoi = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
export const soNguyen = (v, min, max, macDinh) => {
  const n = typeof v === 'number' ? v : parseInt(String(v ?? '').replace(/[^\d]/g, ''), 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.trunc(n))) : macDinh;
};

// Tệp mở từ ngoài có thể hỏng hoặc bị sửa tay: chỉ nhận đúng trường, đúng kiểu.
export function lamSach(tho, d) {
  const goc = trangThaiMoi(d);
  if (!tho || typeof tho !== 'object' || !tho.ve || typeof tho.ve !== 'object') return goc;
  const v = tho.ve, m = goc.ve;
  const ve = {
    loai: ['truong', 'congty', 'hoi'].includes(v.loai) ? v.loai : '',
    donVi: chuoi(v.donVi, 120), noiDung: chuoi(v.noiDung, 80), dongPhu: chuoi(v.dongPhu, 80), ghiChu: chuoi(v.ghiChu, 160),
    donGia: soNguyen(v.donGia, 0, 100000000, m.donGia),
    tuSo: soNguyen(v.tuSo, 0, SO_LON_NHAT, m.tuSo),
    soLuong: soNguyen(v.soLuong, 1, SO_VE_TOI_DA, m.soLuong),
    mau: typeof v.mau === 'string' ? v.mau : m.mau,
    moiTo: KHO[v.moiTo] ? Number(v.moiTo) : m.moiTo,
    xepChong: v.xepChong !== false, cuong: v.cuong !== false, dongTen: v.dongTen !== false,
    logo: typeof v.logo === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v.logo) ? v.logo : '',
    hinhGiai: v.hinhGiai !== false, anhNen: refRieng(v.anhNen), anhTiLe: thuc(v.anhTiLe, .2, 10, 1.78), anhY: thuc(v.anhY, 0, 100, 50), toi: thuc(v.toi, 0, 100, 65), anChu: v.anChu === true,
  };
  const giai = (Array.isArray(tho.giai) ? tho.giai : []).slice(0, 30).map((g, i) => ({
    id: chuoi(g?.id, 40).replace(/[^\w-]/g, '') || `g${i}`, ten: chuoi(g?.ten, 60), soLuong: soNguyen(g?.soLuong, 1, SUAT_TOI_DA, 1), hienVat: chuoi(g?.hienVat, 100), anh: refAnh(g?.anh), nguon: chuoi(g?.nguon, 160),
    ...([0, 1, 2, 3].includes(g?.chang) ? { chang: g.chang } : {}), // Bingo ba chặng: quà trao ở chặng nào, 0 là quay đại trà
  }));
  const s = tho.san && typeof tho.san === 'object' ? tho.san : {};
  const san = { nen: ['do', 'xanh', 'hoi', 'nhat', 'anh'].includes(s.nen) ? s.nen : 'do', anhNen: refRieng(s.anhNen), toi: thuc(s.toi, 0, 90, 10), bay: s.bay !== false, tieuDe: s.tieuDe !== false, ghiCong: s.ghiCong !== false };
  if (san.nen === 'anh' && !san.anhNen) san.nen = 'do';
  const ketQua = (Array.isArray(tho.ketQua) ? tho.ketQua : []).filter((k) => Number.isInteger(k?.so)).slice(0, SO_VE_TOI_DA).map((k) => ({
    giaiId: chuoi(k.giaiId, 40).replace(/[^\w-]/g, ''), ten: chuoi(k.ten, 170), so: k.so, luc: chuoi(k.luc, 40), vang: k.vang === true,
  }));
  const co = new Set(), nguoi = (Array.isArray(tho.nguoi) ? tho.nguoi : []).slice(0, SO_VE_TOI_DA).filter((x) => Array.isArray(x) && Number.isInteger(x[0]) && x[0] >= 0 && x[0] <= SO_LON_NHAT && !co.has(x[0]) && co.add(x[0])).map((x) => [x[0], chuoi(x[1], 80), chuoi(x[2], 80)]);
  return { phienBan: 5, choi: tho.choi === 'bingo' ? 'bingo' : 'quay', bingo: lamSachBingo(tho.bingo), ve, giai: giai.length ? giai : goc.giai, chuaBan: chuoi(tho.chuaBan, 20000), ketQua, san, nguoi, chiCoTen: tho.chiCoTen === true, inTen: tho.inTen !== false };
}

export const tien = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export const soCuoi = (ve) => ve.tuSo + ve.soLuong - 1;
export const soChuSo = (ve) => Math.max(3, String(soCuoi(ve)).length);
export const hienSo = (ve, n) => String(n).padStart(soChuSo(ve), '0');

// ---- Tờ A4 (mm) ----
export const LE = 9, KHE = 4;
export const KHO = {
  4: { cot: 1, hang: 4, ngang: false },
  5: { cot: 1, hang: 5, ngang: false },
  6: { cot: 1, hang: 6, ngang: false },
  8: { cot: 2, hang: 4, ngang: true },
  10: { cot: 2, hang: 5, ngang: true },
};
export function khoVe(moiTo) {
  const k = KHO[moiTo];
  const rongTo = k.ngang ? 297 : 210, caoTo = k.ngang ? 210 : 297;
  const rong = (rongTo - 2 * LE - (k.cot - 1) * KHE) / k.cot;
  const cao = (caoTo - 2 * LE - (k.hang - 1) * KHE) / k.hang;
  const o = [];
  for (let h = 0; h < k.hang; h++) for (let c = 0; c < k.cot; c++) o.push({ x: LE + c * (rong + KHE), y: LE + h * (cao + KHE) });
  return { ...k, rongTo, caoTo, rong, cao, tiLe: rong / cao, o };
}

export const soTo = (ve) => Math.ceil(ve.soLuong / ve.moiTo);

// Các số nằm trên tờ thứ t (từ 0); null là ô trống.
// Xếp chồng: in ra cả xấp, cắt một nhát, chồng các xấp lên nhau theo thứ tự là liền số.
export function soTrenTo(ve, t) {
  const s = soTo(ve), out = [];
  for (let p = 0; p < ve.moiTo; p++) {
    const i = ve.xepChong ? p * s + t : t * ve.moiTo + p;
    out.push(i < ve.soLuong ? ve.tuSo + i : null);
  }
  return out;
}

/**
 * Chia bộ lớn thành các tập để in và lưu PDF: mỗi tập tối đa 100 tờ, cắt cả xấp được trong một lần. Bộ nhỏ thì trả về một tập.
 * Danh sách xếp liền theo bộ phận thì mỗi bộ phận nằm trọn trong tập của mình, tiện giao cho tổ trưởng phát.
 */
export const TO_MOI_TAP = 100, TO_MOT_LAN = 250; // từ 250 tờ trở xuống vẫn in và lưu một lần
export function chiaTap(ve, moiTo, nguoi = []) {
  const cuoi = soCuoi(ve), ca = Math.ceil(ve.soLuong / moiTo), moi = TO_MOI_TAP * moiTo;
  if (ca <= TO_MOT_LAN) return [{ tu: ve.tuSo, sl: ve.soLuong, to: ca, ten: '' }];
  const bp = new Map(nguoi.map((x) => [x[0], (x[2] || '').trim()])), doan = [];
  for (let n = ve.tuSo; n <= cuoi; n++) { const t = bp.get(n) || '', c = doan.at(-1); if (c && c.ten === t) c.sl++; else doan.push({ tu: n, sl: 1, ten: t }); }
  const khac = new Set(doan.map((d) => d.ten)), theo = khac.size > 1 && khac.size === doan.length && doan.length <= 200, out = [];
  for (const d of theo ? doan : [{ tu: ve.tuSo, sl: ve.soLuong, ten: '' }]) for (let i = 0; i < d.sl; i += moi) { const sl = Math.min(moi, d.sl - i); out.push({ tu: d.tu + i, sl, to: Math.ceil(sl / moiTo), ten: d.ten }); }
  return out;
}

export const tenTap = (ve, t, i, loai, them = '') => [`Tập ${String(i + 1).padStart(2, '0')}`, them, t.ten, `${loai} ${hienSo(ve, t.tu)}-${hienSo(ve, t.tu + t.sl - 1)}`].filter(Boolean).join(' ');

// ---- Vé chưa bán: "1005, 1010-1020" ----
export function docDaySo(text, ve) {
  const so = new Set(), loi = [];
  for (const phan of String(text || '').split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean)) {
    const m = phan.match(/^(\d{1,7})(?:\s*(?:-|–|—|đến|den)\s*(\d{1,7}))?$/i);
    if (!m) { loi.push(phan); continue; }
    const a = +m[1], b = m[2] === undefined ? a : +m[2];
    if (a > b || a < ve.tuSo || b > soCuoi(ve)) { loi.push(phan); continue; }
    for (let n = a; n <= b; n++) so.add(n);
  }
  return { so, loi };
}

// ---- Quay số ----
export const daTrung = (tt, giaiId) => (laBingo(tt) ? tt.bingo.trao.filter((k) => k.giaiId === giaiId && !k.vang).length : tt.ketQua.filter((k) => k.giaiId === giaiId && !k.vang).length);
export const giaiKeTiep = (tt) => tt.giai.find((g) => daTrung(tt, g.id) < g.soLuong) || null;

// Số đã gọi tên (kể cả vắng mặt) không quay lại lần nữa.
export function veConLai(tt) {
  const { so: chua } = docDaySo(tt.chuaBan, tt.ve);
  const roi = new Set(tt.ketQua.map((k) => k.so));
  const co = tt.chiCoTen && tt.nguoi?.length ? new Set(tt.nguoi.filter((x) => x[1]).map((x) => x[0])) : null;
  const out = [];
  for (let n = tt.ve.tuSo; n <= soCuoi(tt.ve); n++) if (!chua.has(n) && !roi.has(n) && (!co || co.has(n))) out.push(n);
  return out;
}

// Số ngẫu nhiên đều trong [0, n): bỏ phần dư để không vé nào có cơ hội cao hơn.
export function ngauNhien(n, lay = () => crypto.getRandomValues(new Uint32Array(1))[0]) {
  if (!(n > 0)) throw new Error('Không còn vé để quay');
  const tran = Math.floor(0x100000000 / n) * n;
  let x;
  do x = lay(); while (x >= tran);
  return x % n;
}
export function quayMotSo(tt, lay) {
  const con = veConLai(tt);
  return con[ngauNhien(con.length, lay)];
}

export function thongKe(tt) {
  const { so, loi } = docDaySo(tt.chuaBan, tt.ve);
  const ban = tt.ve.soLuong - so.size;
  return { phatHanh: tt.ve.soLuong, chuaBan: so.size, ban, thu: ban * tt.ve.donGia, loi };
}

// ---- Người giữ vé ----
export const nguoiCua = (tt, so) => { const x = tt.nguoi.find((k) => k[0] === so); return x && x[1] ? { ten: x[1], bp: x[2] } : null; };
export const banDoNguoi = (tt) => new Map(tt.nguoi.filter((x) => x[1]).map((x) => [x[0], { ten: x[1], bp: x[2] }]));
export const tenDu = (p) => (p ? [p.ten, p.bp].filter(Boolean).join(', ') : '');
export const tongSuat = (tt) => tt.giai.reduce((t, g) => t + g.soLuong, 0);
export const daQuay = (tt) => (laBingo(tt) ? tt.bingo.trao.filter((k) => !k.vang).length : tt.ketQua.filter((k) => !k.vang).length);
/** Đã quay hoặc đã gọi số thì khóa số vé, danh sách và cỡ thẻ. */
export const daChoi = (tt) => (laBingo(tt) ? tt.bingo.ra.length + tt.bingo.trao.length > 0 : tt.ketQua.length > 0);
export const xoaKetQua = (tt) => { tt.ketQua = []; Object.assign(tt.bingo, { ra: [], cu: [], trao: [], van: 1, dang: 1, hoa: [] }); };

const boDau = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim();
/**
 * Đọc danh sách dán từ Excel, Google Sheets hoặc gõ tay. Nhận có hoặc không có dòng tiêu đề,
 * cột số vé, cột STT, họ và tên tách hai cột.
 * @returns {{so:number|null, ten:string, bp:string}[]}
 */
export function docNguoi(text) {
  let hang = String(text || '').replace(/\r/g, '').split('\n').map((d) => d.trim() && (d.includes('\t') ? d.split('\t') : d.includes(';') ? d.split(';') : d.split(',')).map((x) => x.replace(/^"|"$/g, '').replace(/\s+/g, ' ').trim())).filter(Boolean);
  if (!hang.length) return [];
  const n = Math.max(...hang.map((h) => h.length));
  const dau = hang[0].map(boDau), laTieuDe = dau.some((x) => /^(stt|tt|ho|ten|ho (va )?ten|ho dem|ho ten.*|so (ve|phieu).*|ma (so|nv|hs|sv).*|bo phan|phong.*|lop|to|don vi|ghi chu)$/.test(x)) && !hang[0].some((x) => /^\d{2,}$/.test(x));
  const cot = { so: -1, stt: -1, ten: [], bp: -1 };
  if (laTieuDe) {
    dau.forEach((x, i) => {
      if (/^(so (ve|phieu)|ma so (ve|phieu))/.test(x)) cot.so = i; else if (/^(stt|tt)$/.test(x)) cot.stt = i;
      else if (/^(ho|ho dem|ho va ten dem|ten|ho (va )?ten.*|nguoi.*)$/.test(x)) cot.ten.push(i); else if (cot.bp < 0 && /bo phan|phong|lop|^to$|don vi|chuc|xuong|chuyen/.test(x)) cot.bp = i;
    });
    hang = hang.slice(1);
  }
  const COT = [...Array(n).keys()], laSo = (i) => hang.length && hang.every((h) => /^\d{1,6}$/.test(h[i] || ''));
  if (cot.so < 0 && cot.stt < 0) { const i = COT.find((c) => laSo(c)); if (i !== undefined) { const lien = hang.every((h, k) => +h[i] === k + 1); if (lien) cot.stt = i; else cot.so = i; } }
  const con = COT.filter((i) => i !== cot.so && i !== cot.stt);
  if (!cot.ten.length) { const i = con.filter((c) => c !== cot.bp).find((c) => hang.some((h) => /\p{L}/u.test(h[c] || ''))); if (i !== undefined) cot.ten = [i]; }
  if (cot.bp < 0) cot.bp = con.find((i) => !cot.ten.includes(i) && hang.some((h) => /\p{L}|\d/u.test(h[i] || ''))) ?? -1;
  return hang.map((h) => ({ so: cot.so >= 0 && /^\d{1,6}$/.test(h[cot.so] || '') ? +h[cot.so] : null, ten: cot.ten.map((i) => h[i] || '').filter(Boolean).join(' ').slice(0, 80), bp: cot.bp >= 0 ? (h[cot.bp] || '').slice(0, 80) : '' })).filter((x) => x.ten).slice(0, SO_VE_TOI_DA);
}
/** Gắn danh sách vào bộ vé. Có cột số vé thì theo cột đó, không thì đánh liên tiếp từ số đầu. Trả về lỗi dạng chữ nếu có. */
export function ganNguoi(tt, ds) {
  if (!ds.length) return 'Chưa đọc được tên nào.';
  const coSo = ds.some((x) => x.so !== null);
  if (coSo) {
    if (ds.some((x) => x.so === null)) return 'Cột số vé có dòng bị trống. Điền đủ rồi dán lại.';
    const so = ds.map((x) => x.so), trung = so.find((x, i) => so.indexOf(x) !== i);
    if (trung !== undefined) return `Số vé ${trung} bị lặp trong danh sách.`;
    const nho = Math.min(...so), lon = Math.max(...so), dau = Math.min(nho, tt.ve.tuSo), cuoi = Math.max(lon, soCuoi(tt.ve));
    if (nho < tt.ve.tuSo || lon > soCuoi(tt.ve)) { if (lon - nho + 1 > SO_VE_TOI_DA) return `Số vé trải từ ${nho} đến ${lon}, quá ${SO_VE_TOI_DA} vé.`; if (cuoi - dau + 1 <= SO_VE_TOI_DA && nho >= tt.ve.tuSo) tt.ve.soLuong = cuoi - tt.ve.tuSo + 1; else { tt.ve.tuSo = nho; tt.ve.soLuong = lon - nho + 1; } }
    tt.nguoi = ds.map((x) => [x.so, x.ten, x.bp]).sort((a, b) => a[0] - b[0]);
  } else {
    tt.ve.soLuong = ds.length; // mỗi người một vé
    tt.nguoi = ds.map((x, i) => [tt.ve.tuSo + i, x.ten, x.bp]);
  }
  return '';
}
