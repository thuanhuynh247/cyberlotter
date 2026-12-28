// Trang giới thiệu Xổ Số Vui: bàn chơi thử, thẻ mang tên đơn vị, ước lượng thời gian. Thẻ và luật dùng chung mã với ứng dụng (thư mục js).
import * as C from './js/core.js';
import * as B from './js/bingo.js';
import { theSvg, KIEU, MAU_COT } from './js/the.js';
import { veSvg, napPhong } from './js/ticket.js';

const $ = (id) => document.getElementById(id), giam = matchMedia('(prefers-reduced-motion:reduce)');
const moi = (so, ve = {}, bg = {}) => { const tt = C.trangThaiMoi(); tt.choi = 'bingo'; Object.assign(tt.ve, { tuSo: 1, soLuong: so, noiDung: 'Bingo vui xuân', dongPhu: `${C.canChi(C.namTet())} ${C.namTet()}` }, ve); Object.assign(tt.bingo, bg); return tt; };
// chỉ chờ phông của thẻ trước, để bàn chơi hiện sớm trên mạng chậm; phông của các mẫu khác tải sau
const nap = (...p) => Promise.all(p.map((x) => document.fonts.load(x, 'Số thẻ ĐẶNG ửữợ 0123'))).catch(() => {});
await nap('400 20px Lexend', '500 20px Lexend', '600 20px Lexend', '700 20px Lexend');

// ---- bàn chơi thử ----
const MAU_BI = ['b', 'i', 'n', 'g', 'o'], SO_THE = 40;
let tt, minh, dangQuay = false, tuGoi = 0, xongVan = false, daCoNguoi = false;
function vanMoi() {
  tt = moi(SO_THE, { donVi: 'Trường Tiểu học Hoa Mai' }); minh = 1 + C.ngauNhien(SO_THE); xongVan = false; daCoNguoi = false;
  $('vua').innerHTML = '<p>Bấm <b>Gọi số</b> để bắt đầu</p>'; $('goi').textContent = 'Gọi số';
  $('noi').textContent = `Trong phòng có ${SO_THE} thẻ, bạn giữ thẻ số ${C.hienSo(tt.ve, minh)}. Thử xem ai Bingo trước.`; veBan();
}
// xem: số thẻ đang hiện; thường là thẻ của khách, lúc có người trúng thì hiện thẻ trúng
function veBan(s = B.soat(tt), xem = minh) {
  const ra = B.daRaSet(tt.bingo), k = B.kiemThe(tt, xem), cuoi = tt.bingo.ra.at(-1)?.so;
  $('the').innerHTML = theSvg(tt, .72, xem, { ten: xem === minh ? 'Thẻ của bạn' : `Thẻ ${C.hienSo(tt.ve, xem)}, đúng Bingo`, bp: '' }, { daRa: ra, xong: k.trung ? k.xong : [], cho: k.cho });
  $('nr').textContent = s.reach.length; $('nb').textContent = s.bingo.length; $('ns').textContent = tt.bingo.ra.length;
  $('o-reach').classList.toggle('co', s.reach.length > 0); $('o-bingo').classList.toggle('co', s.bingo.length > 0);
  $('bang').innerHTML = [...'BINGO'].map((c, h) => `<div style="--m:${MAU_COT[5][h]}"><i>${c}</i>${Array.from({ length: 15 }, (_, i) => { const n = h * 15 + i + 1; return `<b class="${ra.has(n) ? (n === cuoi ? 'co moi' : 'co') : ''}">${n}</b>`; }).join('')}</div>`).join('');
  return k;
}
// lồng quay: 34 khung hình xếp chung một ảnh, chỉ tải khi trang đã hiện xong
const L = { w: 440, h: 300, cot: 6, n: 34, anh: null }, ct = $('long').getContext('2d');
const veKhung = (i) => { if (!L.anh) return; ct.clearRect(0, 0, L.w, L.h); ct.drawImage(L.anh, (i % L.cot) * L.w, Math.floor(i / L.cot) * L.h, L.w, L.h, 0, 0, L.w, L.h); };
{ const dau = new Image(); dau.onload = () => { if (!L.anh) ct.drawImage(dau, 0, 0); }; dau.src = 'img/long-0.webp'; const a = new Image(); a.onload = () => { L.anh = a; veKhung(0); }; const nap = () => { a.src = 'img/long.webp'; }; if (document.readyState === 'complete') nap(); else addEventListener('load', nap); }
const quayLong = () => (!L.anh || giam.matches ? Promise.resolve() : new Promise((ok) => { const t0 = performance.now(); const b = (t) => { const i = Math.min(L.n - 1, Math.floor((t - t0) / 1000 * 32)); veKhung(Math.max(0, i)); if (i < L.n - 1) requestAnimationFrame(b); else ok(); }; requestAnimationFrame(b); }));

async function goi() {
  if (dangQuay) return; if (xongVan) { vanMoi(); return; }
  const so = B.goiSo(tt); if (!so) return;
  if (matchMedia('(max-width:600px)').matches && $('choi').getBoundingClientRect().top > 90) $('choi').scrollIntoView(); // điện thoại: đưa quả bóng vào tầm mắt
  dangQuay = true; $('goi').disabled = true; const truoc = B.soat(tt); tt.bingo.ra.push({ so, luc: '' }); await quayLong();
  const h = B.cotCua(5, so), ten = B.goiTen(5, so);
  $('vua').innerHTML = `<span class="bi"><img src="img/bi-${MAU_BI[h]}.webp" alt=""><i>${'BINGO'[h]}</i><b>${so}</b></span>`;
  const s = B.soat(tt), k = B.kiemThe(tt, minh), co = B.theSo(tt.bingo, minh).includes(so), them = s.bingo.filter((x) => !truoc.bingo.includes(x)), khac = !k.trung && !daCoNguoi && them.length > 0;
  veBan(s, khac ? them[0] : minh);
  let noi = co ? `${ten}. Thẻ của bạn có số này.` : `${ten}. Thẻ của bạn không có.`;
  if (k.trung) { xongVan = true; const ai = s.bingo.length - 1; noi = `Bingo! Thẻ của bạn đủ hàng ở số thứ ${tt.bingo.ra.length}.${ai ? ` Trước hoặc cùng lúc với bạn có ${ai} thẻ nữa.` : ' Bạn là người đầu tiên.'}`; $('goi').textContent = 'Chơi ván mới'; dungTu(); }
  else if (khac) { daCoNguoi = true; dungTu(); noi = `Bingo! Thẻ ${C.hienSo(tt.ve, them[0])} đủ hàng ở số thứ ${tt.bingo.ra.length}, sớm nhất phòng. Bấm Gọi số để chơi tiếp bằng thẻ của bạn.`; }
  else if (them.length) noi = `${ten}. ${them.length > 1 ? `${them.length} thẻ khác vừa Bingo` : `Thẻ ${C.hienSo(tt.ve, them[0])} vừa Bingo`}. Còn quà, bạn chơi tiếp nhé.`;
  else if (k.cho.length) noi = `${ten}. Bạn đang Reach, chỉ còn thiếu ${k.cho.map((x) => B.goiTen(5, x)).join(' hoặc ')}.`;
  if (k.trung || khac) { $('the').classList.remove('trung'); void $('the').offsetWidth; $('the').classList.add('trung'); }
  $('noi').textContent = noi; dangQuay = false; $('goi').disabled = false;
}
const dungTu = () => { clearTimeout(tuGoi); tuGoi = 0; $('tu').setAttribute('aria-pressed', 'false'); $('tu').textContent = 'Tự gọi'; };
const nhip = async () => { await goi(); if (tuGoi) tuGoi = setTimeout(nhip, 900); };
$('goi').onclick = () => { dungTu(); goi(); };
$('tu').onclick = () => { if (tuGoi) { dungTu(); return; } if (xongVan) vanMoi(); $('tu').setAttribute('aria-pressed', 'true'); $('tu').textContent = 'Dừng'; tuGoi = 1; nhip(); };
vanMoi();

// ---- thẻ mang tên đơn vị ----
const mauThe = moi(100, {}, { hat: '0123456789abcdef' });
function veMau() {
  const co = +$('co').value; Object.assign(mauThe.ve, { donVi: $('dv').value, noiDung: $('nd').value || 'Bingo' }); Object.assign(mauThe.bingo, { co, luat: co === 3 ? 'kin' : 1 });
  $('day').innerHTML = B.MAU_THE.map((m, i) => { mauThe.bingo.mau = m; return `<figure>${theSvg(mauThe, B.khoThe(4).tiLe, i + 7)}<figcaption>${KIEU[m].ten}</figcaption></figure>`; }).join('');
}
$('o-ten').addEventListener('input', veMau); $('o-ten').addEventListener('submit', (e) => e.preventDefault()); veMau(); nap('800 20px "Baloo 2"', '400 20px "Yeseva One"').then(veMau);

// ---- thời gian ----
let henTinh;
function tinh() {
  const nguoi = +$('nguoi').value, qua = Math.min(+$('qua').value, nguoi), l = document.querySelector('[name=luat]:checked').value, luat = l === 'kin' ? l : +l;
  const x = moi(nguoi, {}, { hat: '0123456789abcdef', luat }); x.giai = [{ id: 'q', ten: 'Quà', soLuong: qua, hienVat: '', anh: '', nguon: '' }]; const d = B.duKien(x);
  $('k-phut').textContent = d.phut; $('k-chu').textContent = `Người đầu tiên thường Bingo ở số thứ ${d.dau}${qua > 1 ? `, phần quà cuối trao ở khoảng số thứ ${d.cuoi}` : ''} trong 75 số.`;
  $('truc').innerHTML = Array.from({ length: 75 }, (_, i) => `<i class="${i + 1 < d.dau ? 'a' : i + 1 <= Math.max(d.cuoi, d.dau) ? 'b' : ''}"></i>`).join(''); $('truc').setAttribute('aria-label', `${d.dau - 1} số đầu chưa ai Bingo, từ số thứ ${d.dau} tới ${d.cuoi} trao quà`);
}
$('tinh').addEventListener('input', () => { $('v-nguoi').textContent = $('nguoi').value; $('v-qua').textContent = $('qua').value; clearTimeout(henTinh); henTinh = setTimeout(tinh, 60); }); $('tinh').addEventListener('submit', (e) => e.preventDefault()); tinh();

// ---- vài mẫu vé số ----
const HINH = ['xemay', 'tulanh', 'maygiat', 'dienthoai', 'noicom'].map((x) => `img/${x}.webp`);
napPhong().catch(() => {}).then(() => { $('ve').innerHTML = [['nhungdo', 'Công ty Hoa Mai', 'Quà tất niên', 0], ['banhchung', 'Trường Tiểu học Hoa Mai', 'Xổ số vui xuân', 5000], ['oly', 'Trường Tiểu học Hoa Mai', 'Vui ngày tới trường', 0], ['hoicho', 'Hội Khuyến học An Cựu', 'Phiên chợ gây quỹ', 10000], ['trungthu', 'Trường Tiểu học Hoa Mai', 'Đêm hội trăng rằm', 5000]]
  .map(([mau, donVi, noiDung, donGia]) => veSvg({ ...C.boVeMoi(), mau, donVi, noiDung, donGia, dongPhu: String(C.namTet()) }, C.khoVe(5).tiLe, '1068', mau === 'nhungdo' ? HINH : [])).join(''); });

// ---- gửi link ----
let henBao; const bao = (x) => { $('bao').textContent = x; $('bao').classList.add('hien'); clearTimeout(henBao); henBao = setTimeout(() => $('bao').classList.remove('hien'), 3200); };
const laDienThoai = matchMedia('(pointer:coarse)').matches;
for (const n of document.querySelectorAll('[data-gui]')) n.onclick = async () => {
  const url = /claude/.test(location.hostname) ? 'https://github.com/thuanhuynh247/cyberlotter/releases/latest' : location.href.split('#')[0]; // xem trước trong Claude thì gửi link trang tải
  if (laDienThoai && navigator.share) { try { await navigator.share({ title: 'Xổ Số Vui', text: 'Bingo, quay số, in vé cho trường học và công ty', url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); bao('Đã chép link. Dán vào Zalo hoặc email để mở trên máy tính.'); } catch { bao(url); }
};
document.documentElement.dataset.sanSang = '1';
