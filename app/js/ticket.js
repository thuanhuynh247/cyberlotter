// Dựng tấm vé bằng SVG. Phần giống nhau ở mọi vé nằm trong một khuôn (<symbol>),
// mỗi vé chỉ thêm con số, nhờ vậy in vài nghìn vé vẫn nhẹ.
import { tien } from './core.js';
import * as A from './art.js';

const { canhHoa, hoa, nu, denSao, nang } = A;

const f = (n) => +n.toFixed(2);
export const thoat = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hoaChu = (s) => s.toLocaleUpperCase('vi');

const DO_SO = '#8A0A0A';

const DEFS = '<defs><linearGradient id="g-vang" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8D6"/><stop offset=".38" stop-color="#FFDD85"/><stop offset=".6" stop-color="#EDB040"/><stop offset=".8" stop-color="#FFE39A"/><stop offset="1" stop-color="#C98A24"/></linearGradient>'
  + '<linearGradient id="g-vien" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset=".25" stop-color="#C8872B"/><stop offset=".5" stop-color="#FFE9A8"/><stop offset=".75" stop-color="#B87420"/><stop offset="1" stop-color="#FFE9A8"/></linearGradient>'
  + '<radialGradient id="g-hao"><stop offset="0" stop-color="#FFD27A" stop-opacity=".85"/><stop offset=".45" stop-color="#FF9A3C" stop-opacity=".34"/><stop offset="1" stop-color="#FF7A2A" stop-opacity="0"/></radialGradient>'
  + '<radialGradient id="g-bong"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>';

// Nhóm phần thưởng bên phải thân vé: món lớn nhất đứng giữa, tối đa bốn món nhỏ bày phía trước
const coHinh = (than) => Math.min(1, than / 283) * 1.02;
function nhomHinh(than, hinh) {
  if (!hinh.length) return '';
  const k = coHinh(than), xc = than - 70 * k, day = 71;
  const mot = (u, x, y, w, h) => `<ellipse cx="${f(x)}" cy="${f(y - 0.6)}" rx="${f(w * 0.46)}" ry="${f(w * 0.075)}" fill="url(#g-bong)"/><image href="${u}" x="${f(x - w / 2)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" preserveAspectRatio="xMidYMax meet"/>`;
  let s = `<ellipse cx="${f(xc)}" cy="40" rx="${f(86 * k)}" ry="52" fill="url(#g-hao)"/>` + mot(hinh[0], xc, day, 88 * k, 64);
  [[-49, 31], [49, 31], [-26, 25], [26, 25]].slice(0, hinh.length - 1).forEach(([dx, w], i) => { s += mot(hinh[i + 1], xc + dx * k, day + 2 + (i > 1 ? 3 : 0), w * k, w * 1.15 * k); });
  return s;
}
const lua = (tep, nen) => (w) => `<rect width="${w}" height="100" fill="${nen}"/><image href="img/${tep}.jpg" width="${w}" height="100" preserveAspectRatio="xMidYMid slice"/>`;
const VE_ANH = { can: 'trai', muc: '#FFF1CF', tieuDe: 'url(#g-vang)', so: '#A30D18', chuTo: ['Yeseva One', 400], chuNho: ['Lexend', 500], vietHoa: false, coTieuDe: 26, chua: [10, 12], duoi: [10, 10], khung: 'vang', anh: true, nhanSo: true, bong: true, phai: (than) => 143 * coHinh(than), hinh: (w, _ve, hinh) => nhomHinh(w, hinh) };

// chua: phần hình chiếm ở bên phải / bên trái thân vé (đơn vị vé, cao = 100)
export const MAU = {
  nhungdo: { ...VE_ANH, ten: 'Lụa đỏ', nhom: 'congty tet', nen: lua('lua-do', '#6E0711'), cuong: { nen: '#FFF9EC', muc: '#5C0810' } },
  xanhdem: { ...VE_ANH, ten: 'Lụa xanh', nhom: 'congty', nen: lua('lua-xanh', '#0A2166'), cuong: { nen: '#F6F9FF', muc: '#0B1F57' } },
  anhcongty: {
    ...VE_ANH, ten: 'Ảnh của bạn', nhom: 'congty truong lehoi', cuong: { nen: '#FFFDF8', muc: '#2A1210' }, rieng: true,
    nen: (w, ve) => {
      if (!ve?.anhNen) return `${lua('lua-do', '#6E0711')(w)}<rect width="${w}" height="100" fill="#000" opacity=".35"/>`;
      const iw = Math.max(+w, 100 * ve.anhTiLe), ih = iw / ve.anhTiLe, t = ve.toi / 100;
      return `<image href="${urlAnh(ve.anhNen)}" x="${f((w - iw) / 2)}" y="${f(-(ih - 100) * (ve.anhY / 100))}" width="${f(iw)}" height="${f(ih)}" preserveAspectRatio="none"/>`
        + (ve.anChu ? `<linearGradient id="g-toi" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-opacity="0"/><stop offset="1" stop-opacity="${f(t)}"/></linearGradient>`
          : `<linearGradient id="g-toi"><stop offset="0" stop-opacity="${f(t)}"/><stop offset=".42" stop-opacity="${f(t * 0.8)}"/><stop offset=".85" stop-opacity="${f(t * 0.12)}"/></linearGradient>`)
        + `<rect width="${w}" height="100" fill="url(#g-toi)"/>`;
    },
  },
  codien: {
    ten: 'Cổ điển 2008', nhom: 'truong tet', can: 'giua', muc: '#000', tieuDe: '#000', so: DO_SO,
    chuTo: ['Tinos', 700], chuNho: ['Tinos', 700], chuThuong: ['Tinos', 400], vietHoa: true, coTieuDe: 27, chua: [8, 73], duoi: [12, 14],
    nen: (w) => `<rect width="${w}" height="100" fill="#fff"/>`, khung: 'ba', nenCuong: true,
    hinh: (w) => canhHoa(w - 5, { loai: 'mai', canh: '#fff', net: '#000', nhi: '#000', go: '#fff', gan: '#000', day: 0.42 }, 0.82),
  },
  maivang: {
    ten: 'Mai vàng', nhom: 'truong tet', can: 'trai', muc: '#3B1B05', tieuDe: '#C3150F', so: '#C3150F',
    chuTo: ['Alfa Slab One', 400], chuNho: ['Lexend', 500], vietHoa: false, coTieuDe: 24, chua: [9, 91], duoi: [9, 9], nenCuong: true,
    nen: (w) => `<rect width="${w}" height="100" fill="#FFF6D6"/><rect width="${w}" height="3.4" fill="#C3150F"/><rect y="96.6" width="${w}" height="3.4" fill="#C3150F"/>`, khung: '',
    hinh: (w) => canhHoa(w, { loai: 'mai', canh: '#FFC814', net: '#8A4B00', nhi: '#B3240C', go: '#7A4A22', dai: '#6E8F2B', day: 0.4 }, 1.06),
  },
  daohong: {
    ten: 'Đào hồng', nhom: 'truong tet', can: 'giua', muc: '#4A1027', tieuDe: '#B0124A', so: '#B0124A',
    chuTo: ['Yeseva One', 400], chuNho: ['Lexend', 500], vietHoa: false, coTieuDe: 27, chua: [55, 46], duoi: [10, 52], nenCuong: true,
    nen: (w) => `<rect width="${w}" height="100" fill="#FFF1F4"/>`, khung: 'mot',
    hinh: (w) => {
      const k = { loai: 'dao', canh: '#FF9DB6', net: '#B0124A', nhi: '#8E0B38', go: '#6B3A2E', dai: '#7D9A3E', gan: '#E0567F', day: 0.36 };
      return `<g transform="translate(${2 * w} 0) scale(-1 1) translate(${w} 0)">${canhHoa(w, k, 0.66)}</g>`
        + hoa(w - 14, 84, 13, 12, k) + hoa(w - 37, 92, 8.6, 40, k) + hoa(w - 10, 59, 8, -20, k) + nu(w - 31, 75, 3.6, -40, k) + nu(w - 50, 95, 3, -70, k) + nu(w - 23, 58, 2.8, -10, k);
    },
  },
  trungthu: {
    ten: 'Đèn ông sao', nhom: 'truong lehoi', can: 'trai', muc: '#12245E', tieuDe: '#D42A12', so: '#D42A12',
    chuTo: ['Baloo 2', 800], chuNho: ['Baloo 2', 500], vietHoa: false, coTieuDe: 30, chua: [92, 8], duoi: [92, 8],
    nen: (w) => `<rect width="${w}" height="100" fill="#fff"/><path d="M0 0H84Q70 50 84 100H0Z" fill="#12245E"/>`, khung: '',
    hinh: () => [[9, 12, 0.9], [72, 10, 0.7], [66, 88, 1], [8, 84, 0.8], [74, 72, 0.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFD23C"/>`).join('')
      + '<path d="M37 0V18" stroke="#FFD23C" stroke-width=".9"/>' + denSao(37, 49, 27, { do: '#E8371B', doNhat: '#FF7A45', vang: '#FFD23C', xanh: '#35B6A0', net: '#FFD23C', nen: '#1E3A8F' }),
  },
  gayquy: {
    ten: 'Gây quỹ', nhom: 'truong lehoi', can: 'trai', muc: '#123F2C', tieuDe: '#0A6B42', so: '#C2410C',
    chuTo: ['Lexend', 700], chuNho: ['Lexend', 500], vietHoa: false, coTieuDe: 23, chua: [9, 92], duoi: [9, 92], nenCuong: true,
    nen: (w) => `<rect width="${w}" height="100" fill="#fff"/><rect width="${w}" height="3.4" fill="#0A6B42"/>`, khung: '',
    hinh: (w) => nang(w, { mat: '#FFB21A', tia: '#FFC94F', tia2: '#FFE09A', la: '#0A6B42' }),
  },
  oly: {
    ten: 'Vở ô ly', nhom: 'truong', can: 'trai', muc: '#2B2A8C', tieuDe: '#C2263A', so: '#C2263A', chuTo: ['Mali', 600], chuNho: ['Mali', 600], chuThuong: ['Mali', 600], vietHoa: false, coTieuDe: 25, chua: [22, 102], duoi: [22, 9], nenCuong: true,
    nen: (w) => A.oLy(w), khung: '', hinh: (w) => `<path d="M16 0V100" stroke="#E0556A" stroke-width=".8"/>${A.butChi(w)}`,
  },
  bangxanh: {
    ten: 'Bảng xanh', nhom: 'truong', can: 'trai', muc: '#F7F5E8', tieuDe: '#FFE27A', so: '#A30D18', chuTo: ['Mali', 600], chuNho: ['Mali', 600], chuThuong: ['Mali', 600], vietHoa: false, coTieuDe: 25, chua: [13, 100], duoi: [13, 12], cuong: { nen: '#FBFAF2', muc: '#1E4A39' }, nhanSo: true, mucNhan: '#1E4A39',
    nen: (w) => A.bangDen(w), khung: '', hinh: (w) => A.hinhPhan(w),
  },
  phuong: {
    ten: 'Phượng đỏ', nhom: 'truong', can: 'trai', muc: '#3A2412', tieuDe: '#CC1810', so: '#CC1810', chuTo: ['Yeseva One', 400], chuNho: ['Lexend', 500], vietHoa: false, coTieuDe: 27, chua: [10, 88], duoi: [10, 10], nenCuong: true,
    nen: (w) => `<rect width="${w}" height="100" fill="#FFFCF2"/><rect y="97" width="${w}" height="3" fill="#CC1810"/>`, khung: '', hinh: (w) => A.phuongVi(w),
  },
  canhdieu: {
    ten: 'Cánh diều', nhom: 'truong', can: 'trai', muc: '#0B3F77', tieuDe: '#E0401F', so: '#E0401F', chuTo: ['Baloo 2', 800], chuNho: ['Baloo 2', 500], chuThuong: ['Baloo 2', 500], vietHoa: false, coTieuDe: 30, chua: [10, 92], duoi: [10, 74], nenCuong: true,
    nen: (w) => A.troiDieu(w), khung: '', hinh: (w) => A.canhDieu(w),
  },
  loto: {
    ten: 'Lô tô', nhom: 'truong lehoi', can: 'trai', muc: '#1D3E8F', tieuDe: '#D6256B', so: '#D6256B', chuTo: ['Bungee', 400], chuNho: ['Baloo 2', 500], chuThuong: ['Baloo 2', 500], vietHoa: false, len: 1.12, coTieuDe: 21, chua: [10, 106], duoi: [10, 10], nenCuong: true,
    nen: (w) => `<rect width="${w}" height="100" fill="#FFF6C9"/><rect width="${w}" height="4" fill="#1D3E8F"/><rect y="96" width="${w}" height="4" fill="#1D3E8F"/>`, khung: '', hinh: (w) => A.theLoTo(w),
  },
  banhchung: {
    ten: 'Bánh chưng', nhom: 'truong tet', can: 'trai', muc: '#24481A', tieuDe: '#C3150F', so: '#C3150F', chuTo: ['Yeseva One', 400], chuNho: ['Lexend', 500], vietHoa: false, coTieuDe: 27, chua: [11, 106], duoi: [11, 12], nenCuong: true,
    nen: (w) => `<rect width="${w}" height="100" fill="#F6F9E9"/>`, khung: 'mot', hinh: (w) => A.banhChung(w),
  },
  hoicho: {
    ten: 'Hội chợ', nhom: 'truong lehoi', can: 'trai', muc: '#3A2412', tieuDe: '#E8371B', so: '#0C7F84', chuTo: ['Lobster', 400], chuNho: ['Baloo 2', 500], chuThuong: ['Baloo 2', 500], vietHoa: false, coTieuDe: 29, chua: [10, 106], duoi: [10, 10], nenCuong: true, trenThem: 17,
    nen: (w) => `<rect width="${w}" height="100" fill="#FFFDF7"/>${A.dayCo(+w)}`, khung: '', hinh: (w) => A.leuXiec(w),
  },
  noel: {
    ten: 'Giáng sinh', nhom: 'truong lehoi congty', can: 'trai', muc: '#174D33', tieuDe: '#B8131D', so: '#B8131D', chuTo: ['Lobster', 400], chuNho: ['Lexend', 500], vietHoa: false, coTieuDe: 28, chua: [10, 106], duoi: [10, 10], nenCuong: true, trenThem: 17,
    nen: (w) => `<rect width="${w}" height="100" fill="#FCFEFD"/>${A.thong(+w)}`, khung: '', hinh: (w) => A.noel(w),
  },
};

export const urlAnh = (ref) => (ref.startsWith('anh:') ? `anh/${ref.slice(4)}` : `img/${ref.slice(4)}.webp`);

// Đo chữ bằng canvas; test có thể thay bằng hàm khác
let ctx;
export function doChu(text, [ho, dam], co) {
  ctx ||= document.createElement('canvas').getContext('2d');
  ctx.font = `${dam} 100px "${ho}"`;
  return (ctx.measureText(text).width * co) / 100;
}

// Ngắt chữ cho vừa bề ngang: ưu tiên một dòng; nếu phải co quá nhỏ thì xuống hai dòng.
function vua(text, phong, co, rong, toiDa2 = true, do_ = doChu) {
  const w1 = do_(text, phong, co);
  if (w1 <= rong) return { dong: [text], co };
  const mot = { dong: [text], co: (co * rong) / w1 };
  const tu = text.split(/\s+/);
  if (!toiDa2 || tu.length < 3 || mot.co > co * 0.72) return mot;
  let hay = null;
  for (let i = 1; i < tu.length; i++) {
    const a = tu.slice(0, i).join(' '), b = tu.slice(i).join(' ');
    const r = Math.max(do_(a, phong, co), do_(b, phong, co));
    if (!hay || r < hay.r) hay = { r, dong: [a, b] };
  }
  const co2 = Math.min(co * 0.74, (co * rong) / hay.r);
  return co2 > mot.co ? { dong: hay.dong, co: co2 } : mot;
}

const chu = (x, y, s, [ho, dam], co, mau, neo = 'start', them = '') =>
  `<text x="${f(x)}" y="${f(y)}" font-family="'${ho}'" font-weight="${dam}" font-size="${f(co)}" fill="${mau}" text-anchor="${neo}"${them}>${thoat(s)}</text>`;

export const RONG_CUONG = 82;

/**
 * Dựng khuôn vé.
 * @returns {{rong:number, khuon:string, so:(chuoiSo:string)=>string}}
 *   khuon: nội dung <symbol>; so(): phần số in riêng cho từng vé
 */
export function dungVe(ve, tiLe, hinhGiai = [], do_ = doChu) {
  const m = MAU[ve.mau] || MAU.codien;
  const rong = 100 * tiLe, xe = ve.cuong ? RONG_CUONG : 0, than = rong - xe;
  const gia = ve.donGia > 0 ? `${tien(ve.donGia)} đồng` : 'Phiếu dự thưởng';
  const mc = m.cuong?.muc || m.muc, hinhVe = m.anh && ve.hinhGiai && !(m.rieng && ve.anChu) ? hinhGiai : [];
  const viTri = [], thuong = m.chuThuong || ['Lexend', 400];
  let s = '';

  // ---- thân vé ----
  const le = m.khung ? 4 : 0;
  const hinh = m.hinh(than, ve, hinhVe);
  s += `${m.anh ? DEFS : ''}<clipPath id="than"><rect width="${f(than)}" height="100"/></clipPath><g transform="translate(${xe} 0)"><g clip-path="url(#than)">${m.nen(f(than), ve)}${hinh}</g>`;

  let [trai, phai] = m.chua;
  if (hinhVe.length) phai = m.phai(than);
  const anChu = m.rieng && ve.anChu && ve.anhNen;
  const vung = () => than - trai - phai;
  if (ve.logo && !anChu && !m.anh) {
    s += `<image href="${ve.logo}" x="${trai}" y="${le + 7 + (m.trenThem || 0)}" width="22" height="22" preserveAspectRatio="xMidYMid meet"/>`;
  }
  const lui = ve.logo && !anChu && !m.anh ? 26 : 0, canhLogo = ve.logo && m.anh ? 24 : 0; // mẫu có ảnh: logo đứng cạnh tên đơn vị, nhường chỗ cho tiêu đề
  const giua = m.can === 'giua', xChu = (l = 0) => (giua ? trai + l + (vung() - l) / 2 : trai + l), neo = giua ? 'middle' : 'start';

  // xếp các dòng chữ thành một khối rồi canh giữa theo chiều cao
  const khoi = [];
  if (!anChu) {
  if (ve.donVi.trim()) khoi.push({ ...vua(m.vietHoa ? hoaChu(ve.donVi.trim()) : ve.donVi.trim(), m.chuNho, m.vietHoa ? 9.4 : 8.6, vung() - lui - canhLogo, true, do_), phong: m.chuNho, mau: m.muc, sau: canhLogo ? 3.4 : 1.6, l: lui + canhLogo, logo: canhLogo });
  if (ve.noiDung.trim()) khoi.push({ ...vua(m.vietHoa ? hoaChu(ve.noiDung.trim()) : ve.noiDung.trim(), m.chuTo, m.coTieuDe, vung() - lui, true, do_), phong: m.chuTo, mau: m.tieuDe, sau: 1.6, l: lui, to: true });
  if (ve.dongPhu.trim()) khoi.push({ ...vua(m.vietHoa ? hoaChu(ve.dongPhu.trim()) : ve.dongPhu.trim(), m.vietHoa || m.anh ? m.chuTo : m.chuNho, m.anh ? 16 : m.vietHoa ? 12 : 11, vung() - lui, false, do_), phong: m.vietHoa || m.anh ? m.chuTo : m.chuNho, mau: m.anh ? m.tieuDe : m.muc, sau: 2.6, l: lui });
  if (ve.ghiChu.trim()) khoi.push({ ...vua(ve.ghiChu.trim().replace(/\s+/g, ' '), thuong, 6.2, vung() - lui, true, do_), phong: thuong, mau: m.muc, sau: 0, l: lui });
  }
  // chữ hoa có dấu (Ổ, Ế) cao hơn chữ thường nên cần chừa phía trên nhiều hơn
  const LEN = m.len && 0.93 || (m.vietHoa ? 0.94 : 0.93), XUONG = m.vietHoa ? 0.13 : 0.23;
  const caoDong = (k) => k.co * ((k.to && m.len || LEN) + XUONG);
  const caoKhoi = () => khoi.reduce((t, k, i) => t + caoDong(k) * k.dong.length + (i < khoi.length - 1 ? k.sau : 0), 0);
  const tren = le + 4 + (m.trenThem || 0), duoi = 79, cho = duoi - tren;
  let h = caoKhoi();
  if (h > cho) { const r = cho / h; khoi.forEach((k) => { k.co *= r; k.sau *= r; }); h = caoKhoi(); }
  let y = tren + (cho - h) / 2;
  if (canhLogo && !anChu && !ve.donVi.trim()) s += `<image href="${ve.logo}" x="${trai}" y="${le + 5}" width="21" height="13" preserveAspectRatio="xMinYMid meet"/>`;
  for (const k of khoi) {
    if (k.logo) s += `<image href="${ve.logo}" x="${trai}" y="${f(y + (caoDong(k) * k.dong.length) / 2 - 7)}" width="21" height="14" preserveAspectRatio="xMinYMid meet"/>`;
    for (const d of k.dong) { y += caoDong(k); if (m.bong) s += chu(xChu(k.l) + k.co * 0.025, y - k.co * XUONG + k.co * 0.045, d, k.phong, k.co, '#1C0204', neo, ' opacity=".62"'); s += chu(xChu(k.l), y - k.co * XUONG, d, k.phong, k.co, k.mau, neo); }
    y += k.sau;
  }

  // hàng dưới: giá bên trái, số bên phải
  const yDuoi = 91;
  const nhanGia = ve.donGia > 0 ? `Giá vé ${gia}` : gia;
  const [dTrai, dPhai] = m.duoi, wGia = do_(nhanGia, m.chuNho, 7.6);
  s += '</g>';
  viTri.push({ x: xe + than - dPhai - (m.nhanSo ? 5 : 0), y: yDuoi, co: 13, neo: 'end', max: than - dTrai - dPhai - Math.min(wGia, 60) - 7, nhan: m.nhanSo });
  const dongKe = []; // chỗ điền sẵn họ tên, bộ phận trên cuống

  // ---- cuống vé ----
  if (ve.cuong) {
    const gx = xe / 2 + (m.khung ? 1.5 : 0), w = xe - (m.khung ? 18 : 16);
    if (m.cuong) s += `<rect width="${xe}" height="100" fill="${m.cuong.nen}"/>`; else if (m.nenCuong) s += m.nen(xe);
    const dau = vua(ve.donVi.trim() || 'Cuống vé', thuong, 4.8, w, true, do_);
    if (ve.dongTen) {
      const hep = !!m.trenThem, y0 = m.khung ? 15 : hep ? 27 : 13; // mẫu có dây cờ phía trên thì xếp sít lại
      s += chu(gx, y0, m.vietHoa ? 'CUỐNG VÉ' : 'Cuống vé', m.chuNho, 7.4, mc, 'middle');
      viTri.push({ x: gx, y: y0 + (hep ? 16 : 19), co: hep ? 13 : 15, neo: 'middle', max: w });
      s += chu(gx, y0 + (hep ? 25 : 29), gia, m.chuNho, 7, mc, 'middle');
      const xl = gx - w / 2, xr = gx + w / 2;
      ['Họ tên', { truong: 'Lớp, ĐT', congty: 'Bộ phận, ĐT', hoi: 'Địa chỉ, ĐT' }[ve.loai] || (/trường|mầm non|lớp|học sinh|sinh viên/i.test(ve.donVi) || !ve.donVi.trim() ? 'Lớp, ĐT' : 'Bộ phận, ĐT')].forEach((t, i) => {
        const yy = y0 + (hep ? 39 : 45) + i * (hep ? 13 : 15), wt = do_(t, thuong, 5.6);
        dongKe.push({ x: xl + wt + 3, y: yy, w: xr - xl - wt - 3 });
        s += chu(xl, yy, t, thuong, 5.6, mc) + `<path d="M${f(xl + wt + 2)} ${yy + 0.4}H${f(xr)}" stroke="${mc}" stroke-width=".5" stroke-dasharray=".5 1.4" stroke-linecap="round"/>`;
      });
      if (ve.donVi.trim()) { const cc = Math.min(4.6, dau.co); dau.dong.forEach((d, i) => { s += chu(gx, y0 + (hep ? 63 : 70) + i * cc * 1.2 - (dau.dong.length - 1) * 1.5, d, thuong, cc, mc, 'middle'); }); }
    } else {
      s += chu(gx, 30, m.vietHoa ? 'CUỐNG VÉ' : 'Cuống vé', m.chuNho, 9, mc, 'middle');
      viTri.push({ x: gx, y: 54, co: 17, neo: 'middle', max: w });
      s += chu(gx, 74, gia, m.chuNho, 8.6, mc, 'middle');
    }
    s += `<path d="M${xe} ${m.khung ? 5 : 1.5}V${m.khung ? 95 : 98.5}" stroke="${mc}" stroke-width="1" stroke-dasharray=".01 2.3" stroke-linecap="round"/>`;
  }

  // ---- khung ----
  if (m.khung === 'vang') s += `<rect x=".9" y=".9" width="${f(rong - 1.8)}" height="98.2" fill="none" stroke="url(#g-vien)" stroke-width="1.5"/><rect x="3.1" y="3.1" width="${f(rong - 6.2)}" height="93.8" rx="1.6" fill="none" stroke="url(#g-vien)" stroke-width=".45"/>`;
  else
  if (m.khung === 'ba') s += [[0.5, 0.8], [2.1, 0.35], [3.8, 1]].map(([d, n]) => `<rect x="${d}" y="${d}" width="${f(rong - 2 * d)}" height="${100 - 2 * d}" fill="none" stroke="#000" stroke-width="${n}"/>`).join('');
  else if (m.khung === 'mot') s += `<rect x="1" y="1" width="${f(rong - 2)}" height="98" fill="none" stroke="${m.tieuDe}" stroke-width="1"/>`;
  else s += `<rect x=".2" y=".2" width="${f(rong - 0.4)}" height="99.6" fill="none" stroke="${m.muc}" stroke-width=".35"/>`;

  const chuSo = m.chuTo;
  const vuaChu = (x, y, t, p, co, w, mau) => chu(x, y, t, p, Math.min(co, (co * w) / Math.max(1, do_(t, p, co))), mau);
  // p: người giữ vé (nếu có danh sách) {ten, bp}
  const so = (t, p) => {
    const v = viTri[0], c0 = v.co * Math.min(1, v.max / (do_(t, chuSo, v.co) + v.co * 0.3 + do_('Số', m.chuNho, v.co * 0.8))), wSo = (do_(t, chuSo, c0) + do_('Số', m.chuNho, c0 * 0.8) + c0 * (m.nhanSo ? 1.2 : 0.4));
    const nhan = p?.ten ? [p.ten, p.bp].filter(Boolean).join(', ') : nhanGia, wMax = than - dTrai - dPhai - wSo - 9;
    let o = m.bong ? vuaChu(xe + dTrai + 0.25, yDuoi + 0.4, nhan, m.chuNho, 7.6, wMax, '#1C0204').replace('<text ', '<text opacity=".7" ') : '';
    o += vuaChu(xe + dTrai, yDuoi, nhan, m.chuNho, 7.6, wMax, m.muc);
    if (p?.ten) dongKe.forEach((d, i) => { const c = i ? p.bp : p.ten; if (c) o += vuaChu(d.x, d.y - 0.5, c, m.chuNho, 5.8, d.w, mc); });
    return o + soVe(t);
  };
  const soVe = (t) => viTri.map((v0) => {
    // số dài thì co lại cho vừa ô
    const can = do_(t, chuSo, v0.co) + v0.co * 0.3 + do_('Số', m.chuNho, v0.co * 0.8), v = { ...v0, co: v0.co * Math.min(1, v0.max / can) };
    const tw = do_(t, chuSo, v.co), nhan = 'Số', nw = do_(nhan, m.chuNho, v.co * 0.8), k = v.co * 0.3;
    const x0 = v.neo === 'end' ? v.x - tw - k - nw : v.x - (tw + k + nw) / 2;
    if (v.nhan) { const l = v.co * 0.42, xn = x0 - l; return `<rect x="${f(xn)}" y="${f(v.y - v.co * 0.98)}" width="${f(tw + k + nw + 2 * l)}" height="${f(v.co * 1.28)}" rx="1.6" fill="#FFFBF0" stroke="${m.anh ? 'url(#g-vien)' : m.so}" stroke-width=".7"/>${chu(x0, v.y - 0.3, nhan, m.chuNho, v.co * 0.8, m.mucNhan || '#5C0810')}${chu(x0 + nw + k, v.y - 0.3, t, chuSo, v.co, m.so)}`; }
    return chu(x0, v.y, nhan, m.chuNho, v.co * 0.8, v.neo === 'middle' ? mc : m.muc) + chu(x0 + nw + k, v.y, t, chuSo, v.co, m.so);
  }).join('');
  return { rong, khuon: s, so };
}

export const PHONG_CAN = ['600 20px Mali', '400 20px Lobster', '400 20px Bungee', '700 20px Tinos', '400 20px Tinos', '400 20px "Alfa Slab One"', '400 20px "Yeseva One"', '500 20px "Baloo 2"', '800 20px "Baloo 2"', '400 20px Lexend', '500 20px Lexend', '600 20px Lexend', '700 20px Lexend'];
export const napPhong = () => Promise.all(PHONG_CAN.map((p) => document.fonts.load(p, 'Số vé ĐẶNG ửữợ 0123')));

let dem = 0;
// Một vé hoàn chỉnh, đứng riêng (dùng cho xem trước)
export function veSvg(ve, tiLe, chuoiSo, hinhGiai = [], nguoi = null) {
  const { rong, khuon, so } = dungVe(ve, tiLe, hinhGiai);
  const id = `than${++dem}`;
  // mỗi vé một bộ mã riêng: trùng mã với vé ở màn đang ẩn thì chữ vàng và khung vàng mất màu
  return `<svg viewBox="0 0 ${f(rong)} 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Vé số ${thoat(chuoiSo)}">${`${khuon}${so(chuoiSo, nguoi)}`.replaceAll('"than"', `"${id}"`).replaceAll('#than)', `#${id})`).replaceAll('id="g-', `id="${id}g-`).replaceAll('url(#g-', `url(#${id}g-`)}</svg>`;
}
