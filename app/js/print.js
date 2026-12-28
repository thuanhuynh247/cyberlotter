import { khoVe, soTo, soTrenTo, hienSo, soCuoi, tien, thongKe, docDaySo, LE, KHE } from './core.js';
import { dungVe, napPhong, thoat } from './ticket.js';
import { trangThe, bienBanBingo, kichBan, danhSachPhat } from './inbingo.js';

// Dấu cắt nằm giữa khe hai vé, chỉ ở lề giấy nên không dính vào vé
function dauCat(g) {
  let d = '';
  for (let h = 1; h < g.hang; h++) { const y = LE + h * (g.cao + KHE) - KHE / 2; for (const x of [LE - 3.4, g.rongTo - LE + 3.4]) d += `M${x - 2} ${y}h4M${x} ${y - 2}v4`; }
  for (let c = 1; c < g.cot; c++) { const x = LE + c * (g.rong + KHE) - KHE / 2; for (const y of [LE - 3.4, g.caoTo - LE + 3.4]) d += `M${x - 2} ${y}h4M${x} ${y - 2}v4`; }
  return `<svg style="left:0;top:0;width:${g.rongTo}mm;height:${g.caoTo}mm" viewBox="0 0 ${g.rongTo} ${g.caoTo}"><path d="${d}" stroke="#000" stroke-width=".2" fill="none"/></svg>`;
}

function trangVe(ve, thu, hinh, nguoi, tap) {
  const ten = new Map(nguoi.filter((x) => x[1]).map((x) => [x[0], { ten: x[1], bp: x[2] }]));
  const g = khoVe(ve.moiTo), veTo = tap ? { ...ve, tuSo: tap.tu, soLuong: tap.sl } : ve, v = dungVe(ve, g.tiLe, hinh), cat = dauCat(g);
  const vb = `0 0 ${v.rong} 100`;
  let h = `<svg class="kho" aria-hidden="true"><symbol id="khuon" viewBox="${vb}">${v.khuon}</symbol></svg>`;
  const n = thu ? 1 : soTo(veTo);
  for (let t = 0; t < n; t++) {
    h += `<section class="to" style="width:${g.rongTo}mm;height:${g.caoTo - 0.1}mm">${cat}`;
    soTrenTo(veTo, t).forEach((so, p) => {
      if (so === null) return;
      h += `<svg style="left:${g.o[p].x}mm;top:${g.o[p].y}mm;width:${g.rong}mm;height:${g.cao}mm" viewBox="${vb}"><use href="#khuon" width="${v.rong}" height="100"/>${v.so(thu ? 'IN THỬ' : hienSo(ve, so), thu ? null : ten.get(so))}</svg>`;
    });
    h += '</section>';
  }
  return { h, kho: `${g.rongTo}mm ${g.caoTo}mm` };
}

function bienBan(tt) {
  const { ve } = tt, k = thongKe(tt), ngay = new Date(tt.ketQua.at(-1)?.luc || Date.now());
  const gio = (s) => new Date(s).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const hang = [];
  for (const g of [...tt.giai].reverse()) {
    const ds = tt.ketQua.filter((x) => x.giaiId === g.id && !x.vang);
    ds.forEach((x, i) => hang.push(`<tr>${i ? '' : `<td rowspan="${ds.length}">${thoat(g.ten)}</td><td rowspan="${ds.length}">${thoat(g.hienVat) || ''}</td>`}<td class="trung">${hienSo(ve, x.so)}</td><td>${thoat(x.ten)}</td><td class="so">${gio(x.luc)}</td><td></td></tr>`));
  }
  const vang = tt.ketQua.filter((x) => x.vang).map((x) => hienSo(ve, x.so));
  const chua = [...docDaySo(tt.chuaBan, ve).so].sort((a, b) => a - b);
  const gop = []; // gộp dãy liền nhau cho gọn
  for (const n of chua) { const c = gop.at(-1); if (c && c[1] === n - 1) c[1] = n; else gop.push([n, n]); }
  const h = `<main class="bb">
  <header><p><b>${thoat(ve.donVi) || '................................'}</b></p><p>............, ngày ${ngay.getDate()} tháng ${ngay.getMonth() + 1} năm ${ngay.getFullYear()}</p></header>
  <h1>Biên bản quay số trúng thưởng</h1><p>${thoat([ve.noiDung, ve.dongPhu].filter(Boolean).join(' '))}</p>
  <h2>${ve.donGia ? 'Số vé và tiền bán vé' : 'Số phiếu dự thưởng'}</h2>
  <table><tbody>
    <tr><td>Vé đã in, từ số ${hienSo(ve, ve.tuSo)} đến ${hienSo(ve, soCuoi(ve))}</td><td class="so">${tien(k.phatHanh)} vé</td></tr>
    <tr><td>${ve.donGia ? 'Vé chưa bán' : 'Phiếu chưa phát'}, không tham gia quay${gop.length ? `: ${gop.map(([a, b]) => (a === b ? hienSo(ve, a) : `${hienSo(ve, a)}–${hienSo(ve, b)}`)).join(', ')}` : ''}</td><td class="so">${tien(k.chuaBan)} vé</td></tr>
    <tr><td>${ve.donGia ? 'Vé đã bán' : 'Phiếu đã phát'}, tham gia quay</td><td class="so">${tien(k.ban)} vé</td></tr>
    ${tt.nguoi?.length ? `<tr><td>Danh sách người tham gia${tt.chiCoTen ? ' (chỉ quay vé có tên)' : ''}</td><td class="so">${tien(tt.nguoi.filter((x) => x[1]).length)} người</td></tr>` : ''}${ve.donGia ? `<tr><td>Tiền phải thu, ${tien(k.ban)} vé × ${tien(ve.donGia)} đồng</td><td class="so"><b>${tien(k.thu)} đồng</b></td></tr>` : ''}
  </tbody></table>
  <h2>Kết quả</h2>
  <table><thead><tr><th>Giải</th><th>Phần thưởng</th><th>Số trúng</th><th>Người trúng</th><th class="so">Giờ quay</th><th>Ký nhận</th></tr></thead><tbody>${hang.join('') || '<tr><td colspan="6">Chưa quay số.</td></tr>'}</tbody></table>
  ${vang.length ? `<p style="margin-top:3mm">Số đã gọi nhưng vắng mặt, giải được quay lại: ${vang.join(', ')}.</p>` : ''}
  <div class="ky"><div><b>Người quay số</b><span>(ký, ghi rõ họ tên)</span></div><div><b>Người chứng kiến</b><span>(ký, ghi rõ họ tên)</span></div><div><b>Đại diện đơn vị</b><span>(ký, ghi rõ họ tên)</span></div></div>
  <p class="chan-trang">Lập bằng Xổ Số Vui, AT Solution</p>
  </main>`;
  return { h, kho: '210mm 297mm' };
}

window.dungTrang = async (viec) => {
  await napPhong();
  const { h, kho } = viec.loai === 'bienban' ? (viec.tt.choi === 'bingo' ? bienBanBingo(viec.tt) : bienBan(viec.tt)) : viec.loai === 'the' ? trangThe(viec, dauCat) : viec.loai === 'kichban' ? kichBan(viec.tt) : viec.loai === 'phatqua' ? danhSachPhat(viec.tt) : trangVe(viec.ve, viec.thu, viec.hinh || [], viec.nguoi || [], viec.tap);
  const st = document.createElement('style');
  st.textContent = `@page{size:${kho};margin:0}`;
  document.head.append(st);
  document.body.innerHTML = h;
  await document.fonts.ready;
  // ảnh trong SVG không nằm trong document.images: tải trước từng tệp cho chắc rồi mới in
  const tep = new Set([...document.querySelectorAll('image')].map((i) => i.getAttribute('href')).filter((u) => !u.startsWith('data:')));
  await Promise.all([...tep].map((u) => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); }));
  await new Promise((r) => setTimeout(r, 80));
  return document.querySelectorAll('.to').length || 1;
};
