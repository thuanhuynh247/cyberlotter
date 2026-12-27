// Phần tính toán thuần: số vé, xếp tờ A4, vé chưa bán, quay số. Không đụng tới giao diện.

const CAN = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'];
const CHI = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'];
export const canChi = (nam) => `${CAN[nam % 10]} ${CHI[nam % 12]}`;

// Từ tháng 3 trở đi thì cái Tết sắp tới là của năm sau.
export const namTet = (d = new Date()) => (d.getMonth() >= 2 ? d.getFullYear() + 1 : d.getFullYear());

export const SO_VE_TOI_DA = 10000;
export const SO_LON_NHAT = 999999;

export function boVeMoi(d = new Date()) {
  const nam = namTet(d);
  return {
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

export const sanKhauMoi = () => ({ nen: 'do', anhNen: '', toi: 10, bay: true, tieuDe: true });
export const trangThaiMoi = (d) => ({ phienBan: 3, ve: boVeMoi(d), giai: giaiMacDinh(), chuaBan: '', ketQua: [], san: sanKhauMoi() });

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
    id: chuoi(g?.id, 40).replace(/[^\w-]/g, '') || `g${i}`, ten: chuoi(g?.ten, 60), soLuong: soNguyen(g?.soLuong, 1, 500, 1), hienVat: chuoi(g?.hienVat, 100), anh: refAnh(g?.anh), nguon: chuoi(g?.nguon, 160),
  }));
  const s = tho.san && typeof tho.san === 'object' ? tho.san : {};
  const san = { nen: ['do', 'xanh', 'anh'].includes(s.nen) ? s.nen : 'do', anhNen: refRieng(s.anhNen), toi: thuc(s.toi, 0, 90, 10), bay: s.bay !== false, tieuDe: s.tieuDe !== false };
  if (san.nen === 'anh' && !san.anhNen) san.nen = 'do';
  const ketQua = (Array.isArray(tho.ketQua) ? tho.ketQua : []).filter((k) => Number.isInteger(k?.so)).slice(0, SO_VE_TOI_DA).map((k) => ({
    giaiId: chuoi(k.giaiId, 40).replace(/[^\w-]/g, ''), ten: chuoi(k.ten, 60), so: k.so, luc: chuoi(k.luc, 40), vang: k.vang === true,
  }));
  return { phienBan: 3, ve, giai: giai.length ? giai : goc.giai, chuaBan: chuoi(tho.chuaBan, 20000), ketQua, san };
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
export const daTrung = (tt, giaiId) => tt.ketQua.filter((k) => k.giaiId === giaiId && !k.vang).length;
export const giaiKeTiep = (tt) => tt.giai.find((g) => daTrung(tt, g.id) < g.soLuong) || null;

// Số đã gọi tên (kể cả vắng mặt) không quay lại lần nữa.
export function veConLai(tt) {
  const { so: chua } = docDaySo(tt.chuaBan, tt.ve);
  const roi = new Set(tt.ketQua.map((k) => k.so));
  const out = [];
  for (let n = tt.ve.tuSo; n <= soCuoi(tt.ve); n++) if (!chua.has(n) && !roi.has(n)) out.push(n);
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
