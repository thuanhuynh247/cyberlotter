// Bản in của Bingo: tờ thẻ A4, biên bản trao quà, kịch bản một trang cho người dẫn trò.
import { hienSo, soCuoi, tien, soTo, soTrenTo, docDaySo } from './core.js';
import * as B from './bingo.js';
import { dungThe } from './the.js';
import { thoat } from './ticket.js';

export function trangThe({ tt, van, thu }, dauCat) {
  const { ve, bingo: b } = tt, g = B.khoThe(b.moiTo), veTo = { ...ve, moiTo: b.moiTo }, k = dungThe(tt, g.tiLe), vb = `0 0 100 ${k.cao}`, cat = dauCat(g);
  const ten = new Map((tt.inTen ? tt.nguoi : []).filter((x) => x[1]).map((x) => [x[0], { ten: x[1], bp: x[2] }]));
  let h = `<svg class="kho" aria-hidden="true"><symbol id="khuon" viewBox="${vb}">${k.khuon}</symbol></svg>`;
  for (const v of thu ? [van[0]] : van) for (let t = 0; t < (thu ? 1 : soTo(veTo)); t++) {
    h += `<section class="to" style="width:${g.rongTo}mm;height:${g.caoTo - 0.1}mm">${cat}`;
    soTrenTo(veTo, t).forEach((so, p) => {
      if (so === null) return;
      h += `<svg style="left:${g.o[p].x}mm;top:${g.o[p].y}mm;width:${g.rong}mm;height:${g.cao}mm" viewBox="${vb}"><use href="#khuon" width="100" height="${k.cao}"/>${k.the(thu ? null : so, thu ? null : ten.get(so), null, v)}</svg>`;
    });
    h += '</section>';
  }
  return { h, kho: `${g.rongTo}mm ${g.caoTo}mm` };
}

const gop = (ds) => { const r = []; for (const n of ds) { const c = r.at(-1); if (c && c[1] === n - 1) c[1] = n; else r.push([n, n]); } return r; };
const KY = '<div class="ky"><div><b>Người dẫn trò</b><span>(ký, ghi rõ họ tên)</span></div><div><b>Người chứng kiến</b><span>(ký, ghi rõ họ tên)</span></div><div><b>Đại diện đơn vị</b><span>(ký, ghi rõ họ tên)</span></div></div>';
const luatChu = (b) => (b.luat === 'kin' ? 'khoanh kín cả thẻ' : b.luat === 2 ? 'đủ hai hàng ngang, dọc hoặc chéo' : 'đủ một hàng ngang, dọc hoặc chéo');

export function bienBanBingo(tt) {
  const { ve, bingo: b } = tt, ngay = new Date(b.trao.at(-1)?.luc || b.ra.at(-1)?.luc || Date.now()), gio = (s) => (s ? new Date(s).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '');
  const chua = gop([...docDaySo(tt.chuaBan, ve).so].sort((x, y) => x - y)), n = B.theThamGia(tt).length, gi = new Map(tt.giai.map((g) => [g.id, g])), nhieu = b.van > 1;
  const hang = b.trao.map((x, i) => { const g = gi.get(x.giaiId); return `<tr><td class="so">${i + 1}</td><td>${thoat([g?.ten, g?.hienVat].filter((q, j, a) => q && a.indexOf(q) === j).join(': '))}</td><td class="trung">${hienSo(ve, x.so)}</td><td>${thoat(x.ten)}</td><td>${nhieu ? `Ván ${x.van}, s` : 'S'}ố thứ ${x.luot}</td><td class="so">${gio(x.luc)}</td><td></td></tr>`; });
  const van = [...(b.cu || []), b.ra.map((x) => x.so)].map((ds, i) => (ds.length ? `<p>${nhieu ? `Ván ${i + 1}: ` : ''}${ds.map((so) => B.goiTen(b.co, so)).join(', ')}.</p>` : '')).join('');
  return { kho: '210mm 297mm', h: `<main class="bb">
  <header><p><b>${thoat(ve.donVi) || '................................'}</b></p><p>............, ngày ${ngay.getDate()} tháng ${ngay.getMonth() + 1} năm ${ngay.getFullYear()}</p></header>
  <h1>Biên bản trao quà Bingo</h1><p>${thoat([ve.noiDung, ve.dongPhu].filter(Boolean).join(' '))}</p>
  <h2>Thẻ và cách chơi</h2>
  <table><tbody>
    <tr><td>Thẻ đã in, từ số ${hienSo(ve, ve.tuSo)} đến ${hienSo(ve, soCuoi(ve))}</td><td class="so">${tien(ve.soLuong)} thẻ</td></tr>
    <tr><td>Thẻ tham gia${chua.length ? `, không tính thẻ chưa phát: ${chua.map(([x, y]) => (x === y ? hienSo(ve, x) : `${hienSo(ve, x)}–${hienSo(ve, y)}`)).join(', ')}` : ''}</td><td class="so">${tien(n)} thẻ</td></tr>
    <tr><td>Bingo khi ${luatChu(b)}</td><td class="so">${B.CO[b.co].ten}, ${B.CO[b.co].tong} số</td></tr>
  </tbody></table>
  <h2>Người nhận quà, theo thứ tự Bingo</h2>
  <table><thead><tr><th class="so">TT</th><th>Phần quà</th><th>Số thẻ</th><th>Người nhận</th><th>Bingo ở</th><th class="so">Giờ</th><th>Ký nhận</th></tr></thead><tbody>${hang.join('') || '<tr><td colspan="7">Chưa trao phần quà nào.</td></tr>'}</tbody></table>
  ${van ? `<h2>Các số đã gọi, theo đúng thứ tự</h2>${van}` : ''}
  ${KY}<p class="chan-trang">Lập bằng Xổ Số Vui, AT Solution</p></main>` };
}

export function kichBan(tt) {
  const { ve, bingo: b } = tt, d = B.duKien(tt), qua = b.cachTrao === 'nho' ? tt.giai : [...tt.giai].reverse(), ten = [ve.noiDung, ve.dongPhu].filter(Boolean).join(' ') || 'Bingo';
  const trao = { lon: 'Ai Bingo trước nhận món lớn trước.', nho: 'Món nhỏ trao trước, món lớn nhất dành cho người Bingo cuối.', chon: 'Ai Bingo trước được chọn quà trước.', boc: 'Ai Bingo thì bốc thăm xem nhận món nào.' }[b.cachTrao];
  const hangChu = b.luat === 'kin' ? 'kín cả thẻ' : b.luat === 2 ? 'đủ hai hàng' : 'đủ một hàng';
  return { kho: '210mm 297mm', h: `<main class="bb kb">
  <h1>Kịch bản dẫn trò Bingo</h1><p>${thoat([ten, ve.donVi].filter(Boolean).join(', '))}</p>
  ${d ? `<p class="tom"><b>${tien(d.nguoi)} thẻ, ${d.qua} phần quà, khoảng ${d.phut} phút.</b> Người đầu tiên thường Bingo ở số thứ ${d.dau}, trao hết quà ở khoảng số thứ ${d.cuoi} (tính ${B.GIAY_MOI_SO} giây một số, ${B.GIAY_MOI_QUA} giây một lần trao).</p>` : ''}
  <h2>1. Trước giờ chơi</h2><ul><li>Phát mỗi người một thẻ và một cây bút. Thẻ còn dư ghi vào ô “Thẻ chưa phát” trong app.</li><li>Chiếu màn bày quà, giới thiệu món lớn nhất sau cùng.</li></ul>
  <h2>2. Lời mở đầu</h2><blockquote>Mỗi người có một thẻ. Mời mọi người khoanh ô FREE ở giữa trước. Mỗi lần tôi gọi một số, ai có số đó thì khoanh lại. ${b.luat === 'kin' ? 'Khoanh kín cả thẻ là Bingo.' : `Khoanh ${hangChu} ngang, dọc hoặc chéo là Bingo.`} Còn thiếu đúng một số thì đứng lên và hô “Reach!”. ${hangChu[0].toLocaleUpperCase('vi') + hangChu.slice(1)} thì giơ thẻ, hô thật to “Bingo!”. ${trao}</blockquote>
  <h2>3. Mỗi lần gọi số</h2><ul><li>Bấm phím cách. Đọc cả chữ cái và số, hai lần: “${B.goiTen(b.co, b.co === 5 ? 7 : 4)}, ${B.goiTen(b.co, b.co === 5 ? 7 : 4)}”.</li><li>Chờ chừng mười giây cho mọi người dò, rồi mới gọi số kế.</li><li>Khi bảng hiện Reach: “Ai còn thiếu đúng một số? Mời đứng lên cho cả phòng cùng thấy!”</li></ul>
  <h2>4. Khi có người hô Bingo</h2><ul><li>Dừng gọi số. Mời lên sân khấu, bấm phím K, gõ số in ở góc thẻ. App báo đúng Bingo hay còn thiếu số nào.</li><li>Hô nhầm: mời về chỗ chơi tiếp, không phạt.</li><li>Nhiều người Bingo cùng một số: oẳn tù tì để chọn thứ tự, hoặc bấm “Để app xếp thứ tự”.</li><li>Người đã nhận quà nộp lại thẻ, ngồi xem và cổ vũ.</li></ul>
  <h2>5. Quà, theo thứ tự ${b.cachTrao === 'chon' || b.cachTrao === 'boc' ? 'từ lớn tới nhỏ' : 'trao'}</h2><p>${qua.map((g) => thoat(`${String(g.soLuong).padStart(2, '0')} ${g.hienVat || g.ten}`)).join(', ')}.</p>
  <h2>6. Kết thúc</h2><blockquote>Quà đã có chủ. Cảm ơn mọi người, xin một tràng pháo tay cho những ai vừa đứng Reach mà chưa kịp Bingo!</blockquote>
  <p class="phim"><b>Phím cách</b> gọi số <b>K</b> kiểm thẻ <b>B</b> bày quà <b>F11</b> chiếu toàn màn hình</p>
  </main>` };
}
