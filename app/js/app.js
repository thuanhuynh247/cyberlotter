import * as C from './core.js';
import { MAU, veSvg, napPhong, thoat, urlAnh } from './ticket.js';
import { hoa } from './art.js';
import { HINH, doanHinh, tuKhoa, docDanhSach, xepThuTuQuay } from './giai.js';
import { anhGiai, anhNen, anhTuDan, anhTuTha } from './anh.js';
import { taoHieuUng } from './hieuung.js';

const $ = (id) => document.getElementById(id);
const may = window.may;
let tt = C.trangThaiMoi();
let viTri = 0;          // vé đang xem, tính từ 0
let dangQuay = false;
let giaiChon = null;    // giải người dùng tự chọn quay trước
let bay = true;          // sân khấu đang bày giải hay đang quay
let vuaXong = null;     // lượt vừa ra số: giữ trên sân khấu tới khi bấm sang lượt kế

// ---------- lưu tự động ----------
let hen;
const luuNgay = () => { clearTimeout(hen); return may.ghi(tt).catch(() => bao('Không ghi được dữ liệu xuống máy. Bấm Lưu để cất bộ vé ra nơi khác.')); };
const luu = () => { clearTimeout(hen); hen = setTimeout(luuNgay, 400); };

// ---------- thông báo, hộp thoại ----------
let henBao;
function bao(chu, nut, viec) {
  const b = $('bao');
  b.textContent = chu;
  if (nut) { const n = document.createElement('button'); n.textContent = nut; n.onclick = () => { b.classList.remove('hien'); viec(); }; b.append(n); }
  b.classList.add('hien');
  clearTimeout(henBao); henBao = setTimeout(() => b.classList.remove('hien'), nut ? 9000 : 4500);
}
// nut: [[giá trị, chữ, lớp]]; trả về giá trị nút đã bấm, '' nếu bấm Esc
function hoi(html, nut) {
  const h = $('hop');
  $('hop-trong').innerHTML = `${html}<div class="nut">${nut.map(([v, c, l]) => `<button value="${v}" class="${l}">${c}</button>`).join('')}</div>`;
  h.returnValue = '';
  h.showModal();
  return new Promise((xong) => h.addEventListener('close', () => xong(h.returnValue), { once: true }));
}

// ---------- ảnh phần thưởng ----------
const tenQua = (g) => g.hienVat || g.ten || 'Phần thưởng';
const anhCua = (g) => urlAnh(g.anh || `san:${doanHinh(`${g.hienVat} ${g.ten}`)}`);
// hình in lên vé: món lớn trước, bỏ hình trùng
const hinhVe = () => [...new Set([...tt.giai].reverse().map(anhCua))].slice(0, 5);
let xongTep = null;
const chonTep = () => new Promise((ok) => { xongTep = ok; $('tep-anh').click(); });
$('tep-anh').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) xongTep?.(f); xongTep = null; });

// ---------- màn hình In vé ----------
const soVe = (i) => C.hienSo(tt.ve, tt.ve.tuSo + i);
const coKetQua = () => tt.ketQua.length > 0;

const MOI_TO = Object.keys(C.KHO).map(Number);
$('moiTo').innerHTML = MOI_TO.map((n) => `<button type="button" role="radio" data-v="${n}" aria-label="${n} vé mỗi tờ">${n} vé</button>`).join('');
const so3 = (cot) => `<svg viewBox="0 0 44 38" aria-hidden="true">${cot.map((c, i) => `<g transform="translate(${i * 9 + 1} ${i * 3 + 1})"><rect width="24" height="29" fill="#fff" stroke="#4A070E" stroke-width=".9"/>${c.map((s, j) => `<path d="M0 ${9.6 * j}h24" stroke="#B98B52" stroke-width=".6"/><text x="${i === 2 ? 12 : 4.6}" y="${9.6 * j + 7.6}" font-size="7.4" font-weight="600" fill="#8A0A0A" text-anchor="middle" font-family="Lexend">${s}</text>`).join('')}</g>`).join('')}</svg>`;
$('xepChong').innerHTML = `<button type="button" role="radio" data-v="1">${so3([[1, 4, 7], [2, 5, 8], [3, 6, 9]])}<span><b>Cắt cả xấp rồi chồng lại</b><small>Chồng các xấp theo thứ tự là liền số</small></span></button>`
  + `<button type="button" role="radio" data-v="">${so3([[1, 2, 3], [4, 5, 6], [7, 8, 9]])}<span><b>Liền số trên từng tờ</b><small>Hợp khi giao nguyên tờ cho từng nhóm tự cắt</small></span></button>`;

function veMau() {
  $('cac-mau').innerHTML = Object.entries(MAU).map(([k, m]) => `<button role="radio" data-v="${k}" aria-checked="${k === tt.ve.mau}">${veSvg({ ...tt.ve, mau: k, logo: '' }, 3.3, soVe(0), hinhVe())}${m.ten}</button>`).join('');
  tieuDiem($('cac-mau'));
}
// nhóm lựa chọn: chỉ một nút nhận Tab, mũi tên để chuyển
function tieuDiem(nhom) { for (const b of nhom.querySelectorAll('[role=radio]')) b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1; }
function chonTrong(nhom, khi) {
  nhom.addEventListener('click', (e) => { const b = e.target.closest('[role=radio]'); if (b) khi(b.dataset.v); });
  nhom.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const ds = [...nhom.querySelectorAll('[role=radio]')], i = ds.findIndex((b) => b.getAttribute('aria-checked') === 'true');
    khi(ds[(i + d + ds.length) % ds.length].dataset.v);
    nhom.querySelector('[aria-checked=true]')?.focus();
  });
}

function veTo(t) {
  const g = C.khoVe(tt.ve.moiTo), xe = tt.ve.cuong ? g.rong * 0.82 / g.tiLe : 0;
  const o = C.soTrenTo(tt.ve, t).map((n, p) => {
    if (n === null) return '';
    const { x, y } = g.o[p];
    return `<rect x="${x}" y="${y}" width="${g.rong}" height="${g.cao}" fill="none" stroke="#B98B52" stroke-width="1"/>${xe ? `<path d="M${x + xe} ${y}v${g.cao}" stroke="#B98B52" stroke-width="1.2" stroke-dasharray=".1 3" stroke-linecap="round"/>` : ''}<text x="${x + xe + (g.rong - xe) / 2}" y="${y + g.cao / 2}" dominant-baseline="central" text-anchor="middle" font-family="Tinos" font-weight="700" font-size="${Math.min(26, g.cao * 0.62)}" fill="#8A0A0A">${C.hienSo(tt.ve, n)}</text>`;
  }).join('');
  return `<figure style="--tl:${g.rongTo / g.caoTo}"><svg viewBox="0 0 ${g.rongTo} ${g.caoTo}" role="img" aria-label="Tờ ${t + 1}">${o}</svg><figcaption>Tờ ${t + 1}</figcaption></figure>`;
}

function veVe() {
  const { ve } = tt, g = C.khoVe(ve.moiTo);
  viTri = Math.min(viTri, ve.soLuong - 1);
  $('tap').style.setProperty('--ti-le', g.tiLe);
  $('tap').classList.toggle('mot', viTri === ve.soLuong - 1);
  $('ve').innerHTML = veSvg(ve, g.tiLe, soVe(viTri), hinhVe());
  $('lat').max = ve.soLuong - 1; $('lat').value = viTri;
  $('lat').setAttribute('aria-valuetext', `Vé số ${soVe(viTri)}`);
  $('so-dau').textContent = soVe(0); $('so-cuoi').textContent = soVe(ve.soLuong - 1);
}
function veIn() {
  const { ve } = tt, n = C.soTo(ve), g = C.khoVe(ve.moiTo);
  veVe();
  const xem = [...new Set(g.ngang ? [0, n - 1] : [0, 1, n - 1])].filter((t) => t >= 0 && t < n);
  $('cac-to').classList.toggle('ngang', g.ngang);
  $('cac-to').innerHTML = xem.map((t, i) => (i && t - xem[i - 1] > 1 ? '<span class="cach">đến</span>' : '') + veTo(t)).join('');
  $('tom-tat').innerHTML = `<b>${C.tien(ve.soLuong)} vé</b> trên <b>${C.tien(n)} tờ A4</b>${g.ngang ? ' in ngang' : ''}, từ số ${soVe(0)} đến ${soVe(ve.soLuong - 1)}.${ve.donGia ? ` Bán hết thu ${C.tien(ve.soLuong * ve.donGia)} đồng.` : ''}`;
  for (const b of $('moiTo').children) b.setAttribute('aria-checked', String(+b.dataset.v === ve.moiTo));
  for (const b of $('xepChong').children) b.setAttribute('aria-checked', String(!!b.dataset.v === ve.xepChong));
  for (const b of $('cac-mau').children) b.setAttribute('aria-checked', String(b.dataset.v === ve.mau));
  ['moiTo', 'xepChong', 'cac-mau'].forEach((i) => tieuDiem($(i)));
  const m = MAU[ve.mau]; // các chỉnh riêng của mẫu có ảnh
  $('chinh-mau').hidden = !m.anh;
  $('cm-anh').hidden = !m.rieng; $('cm-y').hidden = $('cm-toi').hidden = $('cm-chu').hidden = !(m.rieng && ve.anhNen); $('cm-hinh').hidden = m.rieng && ve.anChu;
  $('ve-nen').textContent = ve.anhNen ? 'Đổi ảnh nền' : 'Chọn ảnh nền công ty';
  $('ve-y').value = ve.anhY; $('ve-toi').value = ve.toi; $('ve-anchu').checked = ve.anChu; $('ve-hinh').checked = ve.hinhGiai;
}

const nhacSo = (chu = '', loi = false) => {
  const khoa = coKetQua() ? 'Đã quay số với bộ vé này nên số vé được khóa. Bấm “Bộ vé mới” để đổi.' : '';
  $('nhac-so').textContent = chu || khoa; $('nhac-so').hidden = !(chu || khoa); $('nhac-so').classList.toggle('loi', loi);
};

// đưa trạng thái lên ô nhập
function doMau() {
  const { ve } = tt;
  for (const k of ['donVi', 'noiDung', 'dongPhu', 'ghiChu']) $(k).value = ve[k];
  $('donGia').value = C.tien(ve.donGia); $('tuSo').value = ve.tuSo; $('soLuong').value = C.tien(ve.soLuong);
  $('tuSo').disabled = $('soLuong').disabled = coKetQua();
  $('cuong').checked = ve.cuong; $('dongTen').checked = ve.cuong && ve.dongTen; $('dongTen').disabled = !ve.cuong;
  $('logo-xem').hidden = $('logo-bo').hidden = !ve.logo; $('logo-chon').textContent = ve.logo ? 'Đổi ảnh' : 'Chọn ảnh';
  if (ve.logo) $('logo-xem').src = ve.logo;
  nhacSo();
}
function doiVe(sua, caMau = true) { Object.assign(tt.ve, sua); if (caMau) veMau(); veIn(); luu(); }

for (const k of ['donVi', 'noiDung', 'dongPhu', 'ghiChu']) $(k).addEventListener('input', (e) => doiVe({ [k]: e.target.value }));
const SO = { donGia: [0, 100000000], tuSo: [0, C.SO_LON_NHAT], soLuong: [1, C.SO_VE_TOI_DA] };
for (const [k, [min, max]] of Object.entries(SO)) {
  const o = $(k);
  o.addEventListener('input', () => {
    const chuSo = o.value.replace(/\D/g, ''), n = parseInt(chuSo, 10);
    if (k !== 'tuSo') o.value = chuSo ? C.tien(n) : ''; else o.value = chuSo;
    if (!chuSo) return;
    if (n > max) nhacSo(k === 'soLuong' ? `Mỗi bộ tối đa ${C.tien(max)} vé.` : 'Đơn giá quá lớn.', true); else nhacSo();
    if (n >= min && n <= max) doiVe({ [k]: n });
  });
  o.addEventListener('blur', () => { const n = C.soNguyen(o.value, min, max, tt.ve[k]); doiVe({ [k]: n }); o.value = k === 'tuSo' ? n : C.tien(n); nhacSo(); });
}
$('cuong').addEventListener('change', (e) => { doiVe({ cuong: e.target.checked }); doMau(); });
$('dongTen').addEventListener('change', (e) => doiVe({ dongTen: e.target.checked }));
chonTrong($('moiTo'), (v) => doiVe({ moiTo: +v }, false));
chonTrong($('xepChong'), (v) => doiVe({ xepChong: !!v }, false));
chonTrong($('cac-mau'), (v) => { doiVe({ mau: v }, false); if (v === 'anhcongty' && !tt.ve.anhNen) chonNenVe(); });
async function chonNenVe(tep) {
  try { const a = await anhNen(tep || await chonTep()); doiVe({ mau: 'anhcongty', anhNen: await may.luuAnh(a.url), anhTiLe: a.tiLe, anhY: 50 }); } catch (e) { console.error(e); bao('Không đọc được ảnh này. Chọn ảnh PNG hoặc JPG khác.'); }
}
$('ve-nen').onclick = () => chonNenVe();
$('ve-y').addEventListener('input', (e) => doiVe({ anhY: +e.target.value }, false));
$('ve-toi').addEventListener('input', (e) => doiVe({ toi: +e.target.value }, false));
$('ve-anchu').addEventListener('change', (e) => doiVe({ anChu: e.target.checked }));
$('ve-hinh').addEventListener('change', (e) => doiVe({ hinhGiai: e.target.checked }));
for (const k of ['ve-y', 've-toi']) $(k).addEventListener('change', veMau);
$('lat').addEventListener('input', (e) => { viTri = +e.target.value; veVe(); });
$('mau-nhap').addEventListener('submit', (e) => e.preventDefault());

$('logo-chon').onclick = () => $('logo-tep').click();
$('logo-bo').onclick = () => { doiVe({ logo: '' }); doMau(); };
$('logo-tep').addEventListener('change', async (e) => {
  const tep = e.target.files[0]; e.target.value = '';
  if (!tep) return;
  try { // thu nhỏ còn tối đa 480 px cho nhẹ bản in
    const url = await new Promise((ok, loi) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = loi; r.readAsDataURL(tep); });
    const anh = new Image(); anh.src = url; await anh.decode();
    const k = Math.min(1, 480 / Math.max(anh.naturalWidth, anh.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(anh.naturalWidth * k); c.height = Math.round(anh.naturalHeight * k);
    c.getContext('2d').drawImage(anh, 0, 0, c.width, c.height);
    doiVe({ logo: c.toDataURL('image/png') }); doMau();
  } catch { bao('Không đọc được ảnh này. Chọn ảnh PNG hoặc JPG khác.'); }
});

const viecIn = (thu) => ({ loai: 've', ve: tt.ve, hinh: MAU[tt.ve.mau].anh ? hinhVe() : [], thu, ngang: C.khoVe(tt.ve.moiTo).ngang });
async function chayIn(nut, viec, dangLam) {
  const cu = nut.textContent; nut.disabled = true; nut.textContent = dangLam;
  try { return await viec(); } catch (e) { console.error(e); bao('Chưa in được. Kiểm tra máy in đã bật và đã cài trên Windows, rồi thử lại.'); return null; } finally { nut.disabled = false; nut.textContent = cu; }
}
const baoLau = (viec) => { if (viec.loai === 've' && !viec.thu && viec.ve.soLuong > 1500) bao('Bộ vé lớn, dựng bản in có thể mất đến một phút.'); };
const inRa = async (nut, viec) => { baoLau(viec); const r = await chayIn(nut, () => may.in(viec), 'Đang mở…'); if (r?.ok) bao('Đã gửi sang máy in.'); else if (r && !r.huy) bao('Chưa in được. Kiểm tra máy in đã bật và đã cài trên Windows, rồi thử lại.'); };
const luuPdf = async (nut, viec, ten) => {
  const cu = nut.textContent; nut.disabled = true; nut.textContent = 'Đang tạo…'; baoLau(viec);
  try { const r = await may.pdf(viec, ten); if (r) bao(`Đã lưu ${r}`, 'Mở PDF', () => may.moPdf()); } catch (e) { console.error(e); bao('Không lưu được PDF. Nếu tệp cũ đang mở thì đóng lại rồi lưu lần nữa.'); } finally { nut.disabled = false; nut.textContent = cu; }
};
const tenBo = () => [tt.ve.donVi, tt.ve.noiDung, tt.ve.dongPhu].filter(Boolean).join(' ') || 'Bo ve';
$('in-ve').onclick = () => inRa($('in-ve'), viecIn(false));
$('in-thu').onclick = () => inRa($('in-thu'), viecIn(true));
$('pdf-ve').onclick = () => luuPdf($('pdf-ve'), viecIn(false), `Vé ${soVe(0)}-${soVe(tt.ve.soLuong - 1)} ${tenBo()}`);

// ---------- màn hình Quay số ----------
const giaiDang = () => {
  const c = tt.giai.find((g) => g.id === giaiChon);
  return c && C.daTrung(tt, c.id) < c.soLuong ? c : C.giaiKeTiep(tt);
};

function veGiai() {
  const dang = giaiDang();
  $('ds-giai').innerHTML = tt.giai.map((g) => {
    const da = C.daTrung(tt, g.id), coQuay = tt.ketQua.some((k) => k.giaiId === g.id), het = da >= g.soLuong;
    return `<div class="g${dang?.id === g.id ? ' dang' : ''}" data-id="${g.id}">
      <input type="radio" name="dang" aria-label="Quay ${thoat(g.ten)}" ${dang?.id === g.id ? 'checked' : ''} ${het || dangQuay ? 'disabled' : ''}>
      <button class="hinh" title="Đổi ảnh" aria-label="Đổi ảnh ${thoat(tenQua(g))}"><img src="${anhCua(g)}" alt=""></button>
      <input class="ten-g" data-k="ten" aria-label="Tên giải" maxlength="60" value="${thoat(g.ten)}">
      <input class="so" data-k="soLuong" aria-label="Số giải" inputmode="numeric" maxlength="3" value="${g.soLuong}" ${dangQuay ? 'disabled' : ''}>
      <button class="xoa" aria-label="Bỏ ${thoat(g.ten)}" title="${coQuay ? 'Đã quay giải này nên không bỏ được' : 'Bỏ giải này'}" ${coQuay || dangQuay || tt.giai.length === 1 ? 'disabled' : ''}>×</button>
      <input class="hv" data-k="hienVat" aria-label="Phần thưởng" maxlength="100" placeholder="Phần thưởng" value="${thoat(g.hienVat)}">
      ${da ? `<span class="da">đã quay ${da}</span>` : ''}</div>`;
  }).join('');
}

function veBan() {
  const k = C.thongKe(tt), n = $('nhac-ban');
  if (document.activeElement !== $('chuaBan')) $('chuaBan').value = tt.chuaBan;
  $('chuaBan').disabled = coKetQua();
  n.classList.toggle('loi', k.loi.length > 0);
  n.textContent = k.loi.length ? `Không có trong bộ vé này: ${k.loi.slice(0, 4).join(', ')}${k.loi.length > 4 ? '…' : ''}. Vé chạy từ ${soVe(0)} đến ${soVe(tt.ve.soLuong - 1)}.`
    : `${C.tien(k.ban)} vé tham gia quay, tiền bán vé ${C.tien(k.thu)} đồng.${coKetQua() ? ' Danh sách này đã khóa vì đã quay.' : ''}`;
}

const theSo = () => $('so-quay').children;
function dungTheSo(chuoi, cho) {
  const n = C.soChuSo(tt.ve);
  $('so-quay').style.setProperty('--n', n);
  $('so-quay').classList.toggle('cho', cho);
  $('so-quay').innerHTML = Array.from({ length: n }, () => `<div><i>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => `<b>${d}</b>`).join('')}</i></div>`).join('');
  [...theSo()].forEach((t, i) => datSo(t, +chuoi[i]));
}
const datSo = (the, v) => { the.dataset.v = v; the.firstChild.style.transform = `translateY(${-(((v % 10) + 10) % 10) * 100 / 11}%)`; };

// ---------- sân khấu ----------
const hu = taoHieuUng($('hu-sau'), $('hu-truoc'));
const NEN = { do: 'san-do', xanh: 'san-xanh' };
const kieuBuc = () => (tt.san.nen === 'xanh' ? 'xanh' : 'do');
const hai = (n) => String(n).padStart(2, '0');

function vePhong() {
  const { san, ve } = tt, rieng = san.nen === 'anh' && san.anhNen;
  const u = rieng ? urlAnh(san.anhNen) : `img/${NEN[san.nen] || 'san-do'}.jpg`;
  if ($('phong-anh').getAttribute('src') !== u) $('phong-anh').src = u;
  $('san').classList.toggle('rieng', !!rieng); $('san').classList.toggle('san-xanh', san.nen === 'xanh');
  $('toi').style.opacity = rieng ? (bay ? san.toi / 100 : Math.max(san.toi, 58) / 100) : 0; // lúc quay thì phủ tối thêm cho rõ số
  const ct = [ve.noiDung, ve.dongPhu].map((x) => x.trim()).filter(Boolean).join(' ');
  $('bien').innerHTML = san.tieuDe ? `${ve.donVi.trim() || ve.logo ? `<div class="dv">${ve.logo ? `<img src="${ve.logo}" alt="">` : ''}${thoat(ve.donVi.trim())}</div>` : ''}${ct ? `<div class="ct" style="--co:${Math.min(6.4, 118 / ct.length).toFixed(2)}cqw;--co2:${Math.min(3.1, 80 / ct.length).toFixed(2)}cqw">${thoat(ct)}</div>` : ''}` : '';
  for (const b of $('nen-chon').children) b.setAttribute('aria-checked', String(b.dataset.v === san.nen));
  if (san.anhNen) $('nen-rieng').src = urlAnh(san.anhNen); else $('nen-rieng').removeAttribute('src');
  tieuDiem($('nen-chon'));
  $('nen-them').hidden = !rieng; $('nen-toi').value = san.toi; $('san-bay').checked = san.bay; $('san-tieude').checked = san.tieuDe;
}

// Chỗ đứng của từng bục, tính theo phần trăm sân khấu: món lớn nhất ở giữa, còn lại chia hai cánh, tối đa hai hàng
function choDung(n) {
  const moiBen = Math.ceil(n / 2), hang = moiBen <= 2 ? 1 : 2, cot = Math.ceil(moiBen / hang), out = [];
  const w = cot === 1 ? 19 : cot === 2 ? 15 : 10.6, buoc = cot === 1 ? 0 : (cot === 2 ? 16.2 : 11.1), sat = cot === 1 ? 19 : cot === 2 ? 25.4 : 28;
  for (let i = 0; i < n; i++) {
    const ben = i % 2 ? 1 : -1, k = i >> 1, h = hang === 1 ? 1 : (k < cot ? 0 : 1), c = hang === 1 ? k : k % cot;
    out.push({ x: 50 + ben * (50 - sat + c * buoc) - (h ? ben * -1.4 : 0), y: hang === 1 ? 9 : h ? 4 : 41, w: hang === 1 ? w * 1.06 : h ? w : w * .93, cao: hang === 1 ? 40 : h ? 21.5 : 23.5, z: h ? 4 : 2 });
  }
  return out;
}
function veBay() {
  const o = $('bay');
  if (!tt.san.bay) { o.innerHTML = ''; return; }
  const ds = [...tt.giai].reverse().slice(0, 13), [lon, ...nho] = ds, cho = choDung(nho.length), k = kieuBuc();
  const mot = (g, p, laLon) => {
    const het = C.daTrung(tt, g.id) >= g.soLuong, chu = `${hai(g.soLuong)} ${tenQua(g)}`;
    const cf = laLon ? (chu.length > 27 ? 1.75 : Math.min(2.6, 44 / chu.length)) : Math.min(p.w * .1, p.w * 2.6 / chu.length + .34);
    return `<button data-id="${g.id}" class="${het ? 'het' : ''}" style="--x:${p.x}%;--y:${p.y}%;--w:${p.w}cqw;--z:${p.z};--len:${laLon ? 75 : 86}%;--sw:${laLon ? 100 : 92}%;--sh:${p.cao}cqh;--ct:${laLon ? 45 : 30}%;--ch:${laLon ? 41 : 56}%;--cf:min(${cf.toFixed(2)}cqw,${(cf * 1.78).toFixed(2)}cqh)" title="Quay ${thoat(g.ten)}"><img class="sp" src="${anhCua(g)}" alt=""><img class="bucx" src="img/${laLon ? 'buc' : 'buc-cao'}-${k}.webp" alt=""><span class="chan">${thoat(chu)}</span></button>`;
  };
  o.innerHTML = nho.map((g, i) => mot(g, cho[i], false)).join('') + mot(lon, { x: 50, y: 6, w: nho.length > 8 ? 28 : 31, z: 5, cao: tt.san.tieuDe ? 47 : 56 }, true);
}
const lonNhat = (g) => tt.giai.at(-1)?.id === g?.id;

function veMon(g) {
  if (!g) return;
  const u = anhCua(g), i = $('mon-anh');
  $('mon-buc').src = `img/buc-${kieuBuc()}.webp`;
  $('mon-nhan').textContent = g.hienVat && g.hienVat !== g.ten ? g.hienVat : `${hai(g.soLuong)} ${g.ten}`;
  if (i.dataset.g !== g.id || i.getAttribute('src') !== u) { i.src = u; i.dataset.g = g.id; i.classList.remove('vao'); void i.offsetWidth; i.classList.add('vao'); }
}
function chuyenBay(b) {
  bay = b && tt.san.bay || (b && tt.san.nen === 'anh');
  $('san').classList.toggle('quay-man', !bay);
  $('ve-bay').textContent = bay ? 'Vào quay số' : 'Bày giải';
  hu.tuBan(bay && $('san').classList.contains('rieng') === false);
  vePhong();
}
const tieuDeGiai = (x) => { $('ten-giai').textContent = x; $('ten-giai').style.setProperty('--ch1', `${Math.min(5.4, 62 / Math.max(8, x.length)).toFixed(2)}cqw`); };

const moTa = (g, luot) => [g.soLuong > 1 ? `Lượt ${luot} trong ${g.soLuong}` : '', g.hienVat].filter(Boolean).join(', ');
function veSan(an = null) { // an: số đang quay, chưa cho lên bảng
  const g = giaiDang(), da = g ? C.daTrung(tt, g.id) : 0, kq = tt.ketQua.filter((k) => k.so !== an);
  const v = vuaXong && tt.giai.find((x) => x.id === vuaXong.giaiId);
  if (!dangQuay && v) {
    tieuDeGiai(v.ten || 'Giải'); veMon(v);
    $('luot').textContent = moTa(v, vuaXong.luot);
    $('quay').hidden = !g; $('quay').disabled = !g;
    $('quay').textContent = !g ? '' : g.id === v.id ? 'Quay tiếp' : `Sang ${g.ten || 'giải kế'}`;
    if (!g) $('doc-kq').textContent = `${vuaXong.doc}. Đã quay xong tất cả các giải.`;
  } else if (!dangQuay) {
    $('quay').textContent = 'Quay số';
    tieuDeGiai(g ? g.ten || 'Giải' : 'Đã quay xong'); veMon(g || tt.giai.at(-1));
    const con = C.veConLai(tt).length;
    $('luot').textContent = g ? moTa(g, da + 1) : 'Lưu biên bản để các bên ký xác nhận.';
    $('quay').disabled = !g || !con; $('quay').hidden = !g;
    if (g && !con) $('luot').textContent = 'Không còn vé nào để quay.';
  }
  veBay();
  const ng = [...new Set(tt.giai.map((x) => x.nguon).filter(Boolean))];
  $('nguon-anh').textContent = ng.length ? `Ảnh: ${ng.join('; ')}` : '';
  $('bang').innerHTML = [...tt.giai].reverse().map((x) => {
    const ds = kq.filter((k) => k.giaiId === x.id);
    return ds.length ? `<section><h3>${thoat(x.ten)}</h3><ul>${ds.map((k) => `<li class="${k.vang ? 'vang' : ''}"><button data-so="${k.so}" title="Ghi tên người trúng hoặc báo vắng mặt"><span>${C.hienSo(tt.ve, k.so)}</span>${k.vang ? '<small>Vắng mặt</small>' : k.ten ? `<small>${thoat(k.ten)}</small>` : ''}</button></li>`).join('')}</ul></section>` : '';
  }).join('');
  $('xoa-kq').hidden = !coKetQua() || dangQuay;
  const cb = $('bang').childElementCount ? `${$('bang').offsetHeight || $('san').clientHeight * .16}px` : '0px';
  $('san').style.setProperty('--bang', cb);
}
function veQuay() {
  vuaXong = null;
  veGiai(); veBan(); vePhong(); veSan();
  dungTheSo('0'.repeat(C.soChuSo(tt.ve)), true);
  $('doc-kq').textContent = '';
}

const giamDong = matchMedia('(prefers-reduced-motion:reduce)');
// Quay các bánh số rồi dừng lần lượt từ trái sang, chữ số cuối dừng sau cùng
function chayBanh(chuoi) {
  $('so-quay').classList.remove('cho');
  const the = [...theSo()];
  if (giamDong.matches) { the.forEach((t, i) => datSo(t, +chuoi[i])); return Promise.resolve(); }
  const TOC = 15, DAU = 1100, BUOC = 750, HAM = 900; // chữ số mỗi giây; mili giây
  return new Promise((xong) => {
    const t0 = performance.now(), dau = the.map((t) => +t.dataset.v);
    const ke = the.map((_, i) => {
      const tHam = DAU + i * BUOC + (i === the.length - 1 ? 500 : 0), v0 = dau[i] + (TOC * tHam) / 1000;
      // quãng hãm: tới đúng chữ số đích, vừa đủ để vận tốc giảm êm về 0
      let d = (((+chuoi[i] - v0) % 10) + 10) % 10; if (d < 3) d += 10;
      return { tHam, v0, d };
    });
    const buoc = (now) => {
      const t = now - t0; let con = false;
      the.forEach((e, i) => {
        const k = ke[i];
        if (t < k.tHam) { datSo(e, dau[i] + (TOC * t) / 1000); con = true; } else {
          const u = Math.min(1, (t - k.tHam) / HAM); datSo(e, k.v0 + k.d * (1 - (1 - u) ** 3)); if (u < 1) con = true; else datSo(e, +chuoi[i]);
        }
      });
      if (con) requestAnimationFrame(buoc); else xong();
    };
    requestAnimationFrame(buoc);
  });
}
async function quay() {
  const g = giaiDang();
  if (dangQuay || !g || $('m-quay').hidden || $('hop').open || $('hop-anh').open) return;
  if (bay) { chuyenBay(false); veQuay(); return; } // từ màn bày giải, bấm lần đầu để lên bục
  if (C.thongKe(tt).loi.length) { bao('Sửa lại danh sách vé chưa bán trước khi quay.'); $('chuaBan').focus(); return; }
  // vừa xong một giải: bấm lần đầu để giới thiệu giải kế, bấm lần nữa mới quay
  if (vuaXong && vuaXong.giaiId !== g.id) { veQuay(); return; }
  let so;
  try { so = C.quayMotSo(tt); } catch { veSan(); return; }
  dangQuay = true; vuaXong = null;
  tieuDeGiai(g.ten || 'Giải'); veMon(g); $('luot').textContent = moTa(g, C.daTrung(tt, g.id) + 1);
  // Ghi xuống máy ngay khi có số, trước khi bánh dừng: tắt máy giữa chừng cũng không quay lại được
  tt.ketQua.push({ giaiId: g.id, ten: '', so, luc: new Date().toISOString(), vang: false });
  $('quay').disabled = true; $('doc-kq').textContent = '';
  await luuNgay();
  veGiai(); veSan(so);
  $('khung-so').classList.remove('trung'); $('khung-so').classList.add('chay');
  await chayBanh(C.hienSo(tt.ve, so));
  $('khung-so').classList.remove('chay'); $('khung-so').classList.add('trung');
  dangQuay = false;
  const doc = `Vé số ${C.hienSo(tt.ve, so)} trúng ${g.ten || 'giải'}`;
  $('doc-kq').textContent = doc;
  vuaXong = { giaiId: g.id, luot: C.daTrung(tt, g.id), doc };
  hu.mung(lonNhat(g)); veGiai(); veBan(); veSan(); doMau();
  $('quay').focus({ focusVisible: false });
}
$('quay').onclick = quay;

$('ds-giai').addEventListener('input', (e) => {
  const g = tt.giai.find((x) => x.id === e.target.closest('.g').dataset.id), k = e.target.dataset.k;
  if (e.target.type === 'radio') { giaiChon = g.id; veQuay(); return; }
  if (k === 'soLuong') { e.target.value = e.target.value.replace(/\D/g, ''); if (!e.target.value) return; g.soLuong = C.soNguyen(e.target.value, Math.max(1, C.daTrung(tt, g.id)), 500, g.soLuong); } else {
    g[k] = e.target.value;
    if (!g.anh) e.target.closest('.g').querySelector('.hinh img').src = anhCua(g); // đổi chữ thì hình có sẵn đổi theo
  }
  veSan(); luu();
});
$('ds-giai').addEventListener('change', (e) => { if (e.target.dataset.k === 'soLuong') { veGiai(); veSan(); } });
$('ds-giai').addEventListener('click', (e) => {
  if (e.target.closest('.hinh')) { moHopAnh(e.target.closest('.g').dataset.id); return; }
  if (!e.target.closest('.xoa')) return;
  tt.giai = tt.giai.filter((x) => x.id !== e.target.closest('.g').dataset.id); veGiai(); veSan(); luu();
});
$('them-giai').onclick = () => { tt.giai.push({ id: `g${Date.now().toString(36)}`, ten: 'Giải Đặc biệt', soLuong: 1, hienVat: '', anh: '', nguon: '' }); veGiai(); veSan(); luu(); $('ds-giai').lastElementChild.querySelector('.ten-g').select(); };
$('dan-ds').onclick = async () => {
  if (coKetQua()) { bao('Đã quay số với bộ vé này nên không thay cả danh sách được. Sửa từng giải hoặc tạo bộ vé mới.'); return; }
  const r = await hoi(`<h2>Dán danh sách giải</h2><p>Mỗi dòng một giải, có thể ghi số lượng ở đầu. Hình minh họa tự chọn theo tên.</p><textarea id="ds-dan" aria-label="Danh sách giải" placeholder="01 Xe Honda Air Blade\n01 Tủ lạnh 4 cửa\n02 Máy giặt\nGiải Khuyến khích: 05 nồi cơm điện"></textarea>`, [['', 'Bỏ qua', 'phu'], ['ok', 'Tạo danh sách', 'chinh']]);
  if (r !== 'ok') return;
  const ds = docDanhSach($('ds-dan').value);
  if (!ds.length) { bao('Chưa đọc được giải nào. Mỗi dòng ghi một giải, ví dụ: 02 Máy giặt.'); return; }
  tt.giai = xepThuTuQuay(ds).map((g, i) => ({ id: `d${i}${Date.now().toString(36)}`, anh: '', nguon: '', ...g }));
  giaiChon = null; chuyenBay(true); veQuay(); luuNgay();
  bao(`Đã tạo ${ds.length} giải, món lớn nhất để quay cuối. Bấm vào hình để thay bằng ảnh thật.`);
};

// ---------- nền sân khấu ----------
async function chonNenSan(tep) {
  try { const a = await anhNen(tep || await chonTep()); tt.san.anhNen = await may.luuAnh(a.url); tt.san.nen = 'anh'; } catch (e) { console.error(e); bao('Không đọc được ảnh này. Chọn ảnh PNG hoặc JPG khác.'); }
  chuyenBay(true); veSan(); luu();
}
chonTrong($('nen-chon'), (v) => { if (v === 'anh' && !tt.san.anhNen) { chonNenSan(); return; } tt.san.nen = v; chuyenBay(bay); veSan(); luu(); });
$('nen-doi').onclick = () => chonNenSan();
$('nen-toi').addEventListener('input', (e) => { tt.san.toi = +e.target.value; vePhong(); luu(); });
$('san-bay').addEventListener('change', (e) => { tt.san.bay = e.target.checked; chuyenBay(true); veSan(); luu(); });
$('san-tieude').addEventListener('change', (e) => { tt.san.tieuDe = e.target.checked; vePhong(); veSan(); luu(); });
$('ve-bay').onclick = () => { if (dangQuay) return; chuyenBay(!bay); veQuay(); };
$('bay').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || dangQuay) return;
  const g = tt.giai.find((x) => x.id === b.dataset.id); if (C.daTrung(tt, g.id) < g.soLuong) giaiChon = g.id;
  chuyenBay(false); veQuay();
});

// ---------- hộp chọn ảnh ----------
let giaiAnh = null, luotTim = 0;
const HA = $('hop-anh');
$('ha-san').innerHTML = Object.entries(HINH).map(([k, t]) => `<button data-k="${k}" title="${t}" aria-label="${t}"><img src="img/${k}.webp" alt="" loading="lazy"></button>`).join('');
function veHopAnh() {
  const g = giaiAnh; if (!g) return;
  $('ha-ten').textContent = `Ảnh cho ${tenQua(g)}`; $('ha-xem').src = anhCua(g); $('ha-nguon').textContent = g.nguon ? `Ảnh: ${g.nguon}` : '';
  const dung = g.anh ? g.anh.replace(/^san:/, '') : doanHinh(`${g.hienVat} ${g.ten}`);
  for (const b of $('ha-san').children) b.setAttribute('aria-pressed', String(b.dataset.k === dung));
}
function moHopAnh(id) {
  giaiAnh = tt.giai.find((x) => x.id === id); if (!giaiAnh) return;
  $('ha-tu').value = tuKhoa(tenQua(giaiAnh)); $('ha-kq').innerHTML = ''; $('ha-bao').textContent = 'Ảnh lấy từ Wikimedia Commons và Openverse. Tên tác giả tự hiện ở góc sân khấu.';
  veHopAnh(); HA.showModal(); $('ha-xong').focus();
}
const dungAnh = (anh, nguon = '') => { giaiAnh.anh = anh; giaiAnh.nguon = nguon; veHopAnh(); veGiai(); veSan(); luuNgay(); };
async function nhanAnh(tep, nguon = '') {
  $('ha-bao').textContent = 'Đang xử lý ảnh…';
  try {
    const a = await anhGiai(tep, $('ha-tach').checked); dungAnh(await may.luuAnh(a.url), nguon);
    $('ha-bao').textContent = a.daTach ? 'Đã tách nền. Nếu bị lẹm vào vật, bỏ tick “Tự tách nền trơn” rồi chọn lại.' : a.trong ? 'Đã nhận ảnh nền trong suốt.' : 'Ảnh này nền không trơn nên giữ nguyên khung. Ảnh sản phẩm nền trắng sẽ đẹp hơn trên bục.';
  } catch (e) { console.error(e); $('ha-bao').textContent = 'Không đọc được ảnh này. Thử ảnh PNG hoặc JPG khác.'; }
}
$('ha-san').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) dungAnh(`san:${b.dataset.k}`); });
$('ha-may').onclick = async () => nhanAnh(await chonTep());
$('ha-dan').onclick = async () => {
  const u = await may.anhDaChep();
  if (u) nhanAnh(u); else $('ha-bao').textContent = 'Chưa có ảnh nào được chép. Bấm phải vào ảnh, chọn “Sao chép hình ảnh” trước.';
};
$('ha-google').onclick = () => may.moGoogle(tenQua(giaiAnh));
$('ha-xong').onclick = () => HA.close();
HA.addEventListener('close', () => { luotTim++; giaiAnh = null; });
HA.addEventListener('paste', async (e) => {
  const f = anhTuDan(e), chu = e.clipboardData?.getData('text/plain')?.trim();
  if (f) { e.preventDefault(); nhanAnh(f); } else if (/^https:\/\/\S+$/.test(chu || '') && e.target.id !== 'ha-tu') { e.preventDefault(); taiVe(chu, ''); }
});
for (const [o, viec] of [[HA, (f) => nhanAnh(f)], [$('san'), (f) => chonNenSan(f)], [document.querySelector('.than'), (f) => chonNenVe(f)]]) {
  o.addEventListener('dragover', (e) => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); o.classList.add('tha'); } });
  o.addEventListener('dragleave', (e) => { if (!o.contains(e.relatedTarget)) o.classList.remove('tha'); });
  o.addEventListener('drop', (e) => { e.preventDefault(); o.classList.remove('tha'); const f = anhTuTha(e); if (f) viec(f); else bao('Chỉ nhận tệp ảnh PNG, JPG hoặc WebP.'); });
}
async function taiVe(url, nguon) {
  const g = giaiAnh; $('ha-bao').textContent = 'Đang tải ảnh…';
  try { const u = await may.taiAnh(url); if (g === giaiAnh && g) await nhanAnh(u, nguon); } catch (e) { console.error(e); if (g === giaiAnh) $('ha-bao').textContent = 'Không tải được ảnh này. Chọn ảnh khác, hoặc chép ảnh từ trình duyệt rồi dán vào.'; }
}
$('ha-tim').addEventListener('submit', async (e) => {
  e.preventDefault(); const q = $('ha-tu').value.trim(); if (!q) return;
  const l = ++luotTim; $('ha-kq').innerHTML = ''; $('ha-bao').textContent = 'Đang tìm…';
  const r = await may.timAnh(q).catch(() => ({ loi: true, anh: [] })); if (l !== luotTim) return;
  $('ha-bao').textContent = r.loi ? 'Không kết nối được kho ảnh. Kiểm tra mạng, hoặc mở Google Hình ảnh rồi chép ảnh về.' : r.anh.length ? `${r.anh.length} ảnh. Bấm để dùng.` : 'Không có ảnh nào. Thử từ khóa tiếng Anh ngắn hơn, hoặc mở Google Hình ảnh.';
  for (const a of r.anh) {
    const b = document.createElement('button'), i = document.createElement('img'); b.type = 'button'; b.title = `${a.ten}\n${a.nguon}`; b.setAttribute('aria-label', a.ten || 'Ảnh'); i.alt = ''; b.append(i); $('ha-kq').append(b);
    may.taiAnh(a.nho).then((u) => { i.src = u; }).catch(() => b.remove());
    b.onclick = () => taiVe(a.to, a.nguon);
  }
});
$('chuaBan').addEventListener('input', (e) => { tt.chuaBan = e.target.value; veBan(); veSan(); luu(); });

$('bang').addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b || dangQuay) return;
  const k = tt.ketQua.find((x) => x.so === +b.dataset.so), g = tt.giai.find((x) => x.id === k.giaiId);
  const s = C.hienSo(tt.ve, k.so);
  if (k.vang) { await hoi(`<h2>Vé số ${s}</h2><p>Đã báo vắng mặt. ${thoat(g?.ten || 'Giải')} được quay lại một số khác.</p>`, [['', 'Đóng', 'chinh']]); return; }
  const r = await hoi(`<h2>Vé số ${s} trúng ${thoat(g?.ten || '')}</h2><label for="nguoi">Người trúng</label><input id="nguoi" maxlength="60" value="${thoat(k.ten)}" placeholder="Họ tên, lớp">`, [['vang', 'Vắng mặt, quay lại giải này', 'chu'], ['', 'Bỏ qua', 'phu'], ['luu', 'Lưu tên', 'chinh']]);
  if (r === 'luu') k.ten = $('nguoi').value.trim().slice(0, 60);
  if (r === 'vang') { k.vang = true; giaiChon = k.giaiId; }
  if (r === 'vang') veQuay(); else if (r) veSan();
  if (r) luuNgay();
});
$('hop-trong').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'nguoi') { e.preventDefault(); $('hop').close('luu'); } });

$('xoa-kq').onclick = async () => {
  const r = await hoi(`<h2>Xóa ${tt.ketQua.length} kết quả đã quay?</h2><p>Mọi số trúng và tên người trúng sẽ mất. Hợp khi vừa quay thử xong và chuẩn bị quay thật.</p>`, [['', 'Giữ lại', 'phu'], ['xoa', 'Xóa kết quả', 'chinh']]);
  if (r !== 'xoa') return;
  tt.ketQua = []; giaiChon = null; doMau(); chuyenBay(true); veQuay(); luuNgay();
};
const viecBB = () => ({ loai: 'bienban', tt });
$('bb-in').onclick = () => inRa($('bb-in'), viecBB());
$('bb-pdf').onclick = () => luuPdf($('bb-pdf'), viecBB(), `Biên bản quay số ${tenBo()}`);

// ---------- chuyển màn hình, bộ vé ----------
function moMan(quayso) {
  $('m-in').hidden = quayso; $('m-quay').hidden = !quayso;
  $('t-in').setAttribute('aria-selected', String(!quayso)); $('t-quay').setAttribute('aria-selected', String(quayso));
  hu.bat(quayso);
  if (quayso) { if (!dangQuay) { chuyenBay(bay); veQuay(); } } else { doMau(); veMau(); veIn(); }
}
$('t-in').onclick = () => moMan(false);
$('t-quay').onclick = () => moMan(true);
const veHet = () => { doMau(); veMau(); veIn(); if (!$('m-quay').hidden) { chuyenBay(bay); veQuay(); } };

const thayDuoc = async (viec) => {
  if (dangQuay) return false;
  if (!coKetQua()) return true;
  return (await hoi(`<h2>${viec}?</h2><p>Bộ vé đang làm đã có ${tt.ketQua.length} kết quả quay số. Lưu ra tệp trước nếu cần giữ.</p>`, [['', 'Quay lại', 'phu'], ['ok', viec, 'chinh']])) === 'ok';
};
$('bo-moi').onclick = async () => {
  if (!(await thayDuoc('Tạo bộ vé mới'))) return;
  const { donVi, logo, mau, cuong, dongTen, moiTo, xepChong } = tt.ve;
  const { san } = tt, { hinhGiai, anhNen: nenVe, anhTiLe, anhY, toi, anChu } = tt.ve;
  tt = C.trangThaiMoi(); Object.assign(tt.ve, { donVi, logo, mau, cuong, dongTen, moiTo, xepChong, hinhGiai, anhNen: nenVe, anhTiLe, anhY, toi, anChu }); tt.san = san;
  viTri = 0; giaiChon = null; bay = true; moMan(false); luuNgay(); $('noiDung').focus();
  bao('Đã tạo bộ vé mới, giữ lại tên đơn vị và mẫu vé.');
};
const luuTep = async () => { const r = await may.luuBoVe(tt, tenBo()).catch(() => { bao('Không lưu được vào thư mục này. Chọn thư mục khác.'); }); if (r) bao(`Đã lưu ${r}`); };
const moTep = async () => {
  if (!(await thayDuoc('Mở bộ vé khác'))) return;
  dungBoVe(await may.moBoVe());
};
const dungBoVe = (r) => {
  if (!r) return;
  if (r.loi || !r.tt?.ve) { bao(`${r.ten} không phải bộ vé CyberLotter hoặc đã hỏng.`); return; }
  tt = C.lamSach(r.tt); if (!MAU[tt.ve.mau]) tt.ve.mau = 'nhungdo'; viTri = 0; giaiChon = null; bay = true; veHet(); luuNgay(); bao(`Đã mở ${r.ten}`);
};
const moTepCho = async () => { if (await thayDuoc('Mở bộ vé khác')) dungBoVe(await may.tepCho()); };
may.khiCoTep(() => { if (!$('hop').open && !$('hop-anh').open) moTepCho(); });
$('bo-luu').onclick = luuTep; $('bo-mo').onclick = moTep;

$('gioi-thieu').onclick = async () => hoi(`<h2>CyberLotter ${thoat(await may.phienBan())}</h2><p>Bản đầu tiên ra đời khoảng năm 2007 ở Huế, viết giúp một trường tiểu học in vé quay số vui xuân cho học sinh. Bản này viết lại từ đầu trên cùng ý tưởng.</p><p>Miễn phí cho trường học, hội đoàn, công ty và các hoạt động gây quỹ. Chạy trên máy của bạn, chỉ dùng mạng khi bạn bấm tìm ảnh.</p>`, [['', 'Đóng', 'chinh']]);

const toanMan = (b) => may.toanManHinh(b);
$('to-man').onclick = () => toanMan();
let henYen; document.addEventListener('mousemove', () => { document.body.classList.remove('yen'); clearTimeout(henYen); henYen = setTimeout(() => document.body.classList.add('yen'), 2600); });
may.khiToanManHinh((b) => { document.body.classList.toggle('chieu', b && !$('m-quay').hidden); $('to-man').textContent = b ? 'Thoát toàn màn hình' : 'Chiếu toàn màn hình'; });
window.addEventListener('resize', () => { if (!$('m-quay').hidden && !dangQuay) veSan(); });
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && !e.altKey && !$('hop').open && !$('hop-anh').open) {
    const k = e.key.toLowerCase();
    if (k === 's') { e.preventDefault(); luuTep(); } else if (k === 'o') { e.preventDefault(); moTep(); } else if (k === 'p') { e.preventDefault(); ($('m-in').hidden ? $('bb-in') : $('in-ve')).click(); }
    return;
  }
  if (e.key === 'F11') { e.preventDefault(); if ($('m-in').hidden) toanMan(); }
  if (e.key === 'Escape' && document.body.classList.contains('chieu') && !$('hop').open) toanMan(false);
  if (e.key.toLowerCase() === 'b' && !$('m-quay').hidden && !dangQuay && !e.target.closest('input,textarea,dialog')) { e.preventDefault(); $('ve-bay').click(); }
  if (e.key === ' ' && !$('m-quay').hidden && !e.target.closest('input,textarea,button,dialog')) { e.preventDefault(); if (!e.repeat) quay(); }
});
window.addEventListener('beforeunload', () => { clearTimeout(hen); may.ghi(tt); });

// ---------- khởi động ----------
$('bieu-tuong').innerHTML = `<path d="M1.5 7h29v6a3 3 0 0 0 0 6v6h-29v-6a3 3 0 0 0 0-6Z" fill="#fff"/>${hoa(16, 16.6, 7.6, 0, { loai: 'mai', canh: '#FFC814', net: '#8A4B00', nhi: '#B3240C', day: 0.5 })}`;
await napPhong();
tt = C.lamSach(await may.doc());
if (!MAU[tt.ve.mau]) tt.ve.mau = 'nhungdo';
veHet();
const tepDau = await may.tepCho();
if (tepDau && await thayDuoc('Mở bộ vé khác')) dungBoVe(tepDau);
document.documentElement.dataset.sanSang = '1';
