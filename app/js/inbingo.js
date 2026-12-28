// Bản in của Bingo: tờ thẻ A4, biên bản trao quà, kịch bản một trang cho người dẫn trò.
import { hienSo, soCuoi, tien, soTo, soTrenTo, docDaySo } from './core.js';
import * as B from './bingo.js';
import * as K from './bachang.js';
import { dungThe } from './the.js';
import { thoat } from './ticket.js';

export function trangThe({ tt, van, thu, tap }, dauCat) {
  const { ve, bingo: b } = tt, g = B.khoThe(b.moiTo), veTo = { ...ve, moiTo: b.moiTo, ...(tap ? { tuSo: tap.tu, soLuong: tap.sl } : {}) }, k = dungThe(tt, g.tiLe), vb = `0 0 100 ${k.cao}`, cat = dauCat(g);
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
  if (K.laChang(tt)) return bienBanChang(tt);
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
  if (K.laChang(tt)) return kichBanChang(tt);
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

// ---------- ba chặng ----------
const tenMon = (g) => [g?.ten, g?.hienVat].filter((q, j, a) => q && a.indexOf(q) === j).join(': ');
const hai = (n) => String(n).padStart(2, '0');
const monNgan = (g) => `${hai(g.soLuong)} ${g.hienVat || g.ten}`;
const dauTrang = (ve, ngay) => `<header><p><b>${thoat(ve.donVi) || '................................'}</b></p><p>............, ngày ${ngay.getDate()} tháng ${ngay.getMonth() + 1} năm ${ngay.getFullYear()}</p></header>`;
const gioGhi = (s) => (s ? new Date(s).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '');

/** Danh sách để bàn phát quà đối chiếu và lấy chữ ký: mỗi bộ phận bắt đầu ở trang mới, tổ trưởng cầm riêng tờ của mình. */
export function danhSachPhat(tt) {
  const { ve } = tt, nhom = K.theoBoPhan(tt), gi = new Map(tt.giai.map((g) => [g.id, g])), bp = new Map(tt.nguoi.map((x) => [x[0], x[1]])), tong = nhom.reduce((t, x) => t + x[1].length, 0), ngay = new Date(tt.bingo.trao.at(-1)?.luc || Date.now()), nhieu = nhom.length > 1, ten = thoat([ve.noiDung, ve.dongPhu].filter(Boolean).join(' '));
  const mon = (ds) => tt.giai.map((g) => [g, ds.filter((t) => t.giaiId === g.id).length]).filter((x) => x[1]).reverse().map(([g, n]) => `${hai(n)} ${thoat(g.hienVat || g.ten)}`).join(', ');
  const bang = (ds) => `<table><thead><tr><th class="so">TT</th><th>Số thẻ</th><th>Người nhận</th><th>Phần quà</th><th>Trúng ở</th><th class="kyn">Ký nhận</th></tr></thead><tbody>${ds.map((t, i) => `<tr><td class="so">${i + 1}</td><td class="trung">${hienSo(ve, t.so)}</td><td>${thoat(bp.get(t.so) || (nhieu ? '' : t.ten))}</td><td>${thoat(gi.get(t.giaiId)?.hienVat || gi.get(t.giaiId)?.ten)}</td><td class="gon">${K.nhanChang(t.chang)}</td><td></td></tr>`).join('')}</tbody></table>`;
  const tongHop = nhieu ? `<section class="phat">${dauTrang(ve, ngay)}<h1>Tổng hợp quà theo bộ phận</h1><p>${ten}</p><table><thead><tr><th>Bộ phận</th><th>Phần quà</th><th class="so">Số phần</th></tr></thead><tbody>${nhom.map(([k, ds]) => `<tr><td${k.length < 24 ? ' class="gon"' : ''}>${thoat(k)}</td><td>${mon(ds)}</td><td class="so">${tien(ds.length)}</td></tr>`).join('')}<tr><td><b>Cộng</b></td><td>${mon(nhom.flatMap((x) => x[1]))}</td><td class="so"><b>${tien(tong)}</b></td></tr></tbody></table></section>` : '';
  return { kho: '210mm 297mm', h: `<main class="bb">${tongHop}${nhom.map(([k, ds]) => `<section class="phat">${dauTrang(ve, ngay)}<h1>Danh sách phát quà${k ? `: ${thoat(k)}` : ''}</h1><p>${ten}, ${tien(ds.length)} phần</p>${bang(ds)}</section>`).join('') || '<h1>Danh sách phát quà</h1><p>Chưa có ai trúng.</p>'}</main>` };
}

function bienBanChang(tt) {
  const { ve, bingo: b } = tt, ngay = new Date(b.trao.at(-1)?.luc || b.ra.at(-1)?.luc || Date.now()), chua = gop([...docDaySo(tt.chuaBan, ve).so].sort((x, y) => x - y)), gi = new Map(tt.giai.map((g) => [g.id, g])), nhieu = b.van > 1, so = (x) => hienSo(ve, x), cac = [];
  for (let v = 1; v <= b.van; v++) for (const c of [1, 2, 3]) {
    const ds = b.trao.filter((x) => x.van === v && x.chang === c); if (!ds.length) continue;
    const hoa = b.hoa.filter((x) => x.van === v && x.chang === c).map((x) => `<p>Số thứ ${x.luot}: ${x.so.length} thẻ cùng ${K.CHANG[c].du} (${x.so.map(so).join(', ')}), còn ${x.suat} suất nên máy bốc thăm.</p>`).join('');
    cac.push(`<h2>${nhieu ? `Ván ${v}, ${K.CHANG[c].ten.toLowerCase()}` : K.CHANG[c].ten}: ${K.CHANG[c].du}</h2><table><thead><tr><th class="so">TT</th><th>Phần quà</th><th>Số thẻ</th><th>Người nhận</th><th>Đủ ở</th><th class="so">Giờ</th></tr></thead><tbody>${ds.map((x, i) => `<tr><td class="so">${i + 1}</td><td>${thoat(tenMon(gi.get(x.giaiId)))}</td><td class="trung">${so(x.so)}</td><td>${thoat(x.ten)}${x.vang ? ' (vắng mặt, suất trao cho người khác)' : ''}</td><td class="gon">Số thứ ${x.luot}</td><td class="so">${gioGhi(x.luc)}</td></tr>`).join('')}</tbody></table>${hoa}`);
  }
  const dot = [...new Set(b.trao.filter((x) => !x.chang).map((x) => x.dot))].map((d) => { const ds = b.trao.filter((x) => x.dot === d), vg = ds.filter((x) => x.vang); return `<p><b>Đợt ${d}, ${gioGhi(ds[0].luc)}, ${tien(ds.length)} phần ${thoat(gi.get(ds[0].giaiId)?.hienVat || gi.get(ds[0].giaiId)?.ten)}:</b> ${ds.map((x) => so(x.so)).join(', ')}.${vg.length ? ` Vắng mặt: ${vg.map((x) => so(x.so)).join(', ')}.` : ''}</p>`; }).join('');
  const van = [...(b.cu || []), b.ra.map((x) => x.so)].map((ds, i) => (ds.length ? `<p>${nhieu ? `Ván ${i + 1}: ` : ''}${ds.map((x) => B.goiTen(b.co, x)).join(', ')}.</p>` : '')).join('');
  return { kho: '210mm 297mm', h: `<main class="bb">${dauTrang(ve, ngay)}
  <h1>Biên bản trao quà Bingo</h1><p>${thoat([ve.noiDung, ve.dongPhu].filter(Boolean).join(' '))}</p>
  <h2>Thẻ và cách chơi</h2>
  <table><tbody>
    <tr><td>Thẻ đã in, từ số ${so(ve.tuSo)} đến ${so(soCuoi(ve))}</td><td class="so">${tien(ve.soLuong)} thẻ</td></tr>
    <tr><td>Thẻ tham gia${chua.length ? `, không tính thẻ chưa phát: ${chua.map(([x, y]) => (x === y ? so(x) : `${so(x)}–${so(y)}`)).join(', ')}` : ''}</td><td class="so">${tien(B.theThamGia(tt).length)} thẻ</td></tr>
    <tr><td>Một thẻ chơi ba chặng: đủ một hàng, đủ hai hàng, kín thẻ. Đủ trước nhận trước, đủ cùng một số mà thiếu suất thì máy bốc thăm. Mỗi thẻ trúng tối đa một chặng.</td><td class="so">${B.CO[b.co].ten}, ${B.CO[b.co].tong} số</td></tr>
  </tbody></table>
  ${cac.join('') || '<p>Chưa có ai trúng.</p>'}
  ${dot ? `<h2>Quay đại trà từ số thẻ, bỏ những thẻ đã trúng</h2>${dot}` : ''}
  ${van ? `<h2>Các số đã gọi, theo đúng thứ tự</h2>${van}` : ''}
  <p style="margin-top:3mm">Chữ ký của từng người nhận nằm ở danh sách phát quà kèm theo.</p>
  ${KY}<p class="chan-trang">Lập bằng Xổ Số Vui, AT Solution</p></main>` };
}

function kichBanChang(tt) {
  const { ve, bingo: b } = tt, d = K.uocChang(tt), ten = [ve.noiDung, ve.dongPhu].filter(Boolean).join(' ') || 'Bingo', co = d ? d.cac.filter((x) => x.suat) : [], qua = (k) => [...tt.giai].reverse().filter((g) => (g.chang || 0) === k).map((g) => thoat(monNgan(g))).join(', '), dt = qua(0);
  const nghi = co.length > 1 ? co.slice(1).map((x, i) => ({ sau: co[i], truoc: x, dai: x.dau - co[i].cuoi })).sort((x, y) => y.dai - x.dai)[0] : null;
  return { kho: '210mm 297mm', h: `<main class="bb kb">
  <h1>Kịch bản dẫn trò Bingo ba chặng</h1><p>${thoat([ten, ve.donVi].filter(Boolean).join(', '))}</p>
  ${d ? `<p class="tom"><b>${tien(d.nguoi)} thẻ, ${tien(d.qua)} phần quà trên sân khấu${d.daiTra ? `, ${tien(d.daiTra)} phần quay đại trà` : ''}, khoảng ${d.phut} phút.</b> Tính ${K.GIAY_SO} giây một số, ${K.GIAY_CONG_BO} giây mỗi lần công bố, ${K.GIAY_DAI_TRA} giây mỗi đợt quay đại trà.</p>` : ''}
  <h2>1. Trước giờ chơi</h2><ul><li>Phát thẻ qua tổ trưởng từ hôm trước. Thẻ còn dư ghi vào ô “Thẻ chưa phát” trong app.</li><li>Dặn mỗi người mang bút và giữ thẻ tới khi nhận quà.</li></ul>
  <h2>2. Lời mở đầu</h2><blockquote>Mỗi người một thẻ, chơi suốt ba chặng: đủ một hàng, đủ hai hàng, rồi kín cả thẻ. Mời khoanh ô FREE ở giữa trước. Tôi gọi số nào, ai có thì khoanh. Không cần chạy lên sân khấu: máy tự tìm thẻ trúng và hiện số thẻ lên màn hình. Nhiều người đủ cùng một số thì máy bốc thăm. Ai trúng rồi thì mang thẻ tới bàn phát quà.</blockquote>
  <h2>3. Ba chặng</h2>
  <table><thead><tr><th>Chặng</th><th>Phần quà</th><th>Người đầu tiên</th><th>Đủ người</th></tr></thead><tbody>${co.map((x) => `<tr><td>${K.CHANG[x.k].ngan}</td><td>${qua(x.k)}</td><td>khoảng số thứ ${x.dau}</td><td>khoảng số thứ ${x.cuoi}</td></tr>`).join('')}</tbody></table>
  <h2>4. Mỗi lần gọi số</h2><ul><li>Bấm phím cách. Đọc cả chữ cái và số, hai lần: “${B.goiTen(b.co, b.co === 5 ? 7 : 4)}, ${B.goiTen(b.co, b.co === 5 ? 7 : 4)}”. Chờ chừng mười lăm giây.</li><li>Có người trúng thì màn hình hiện số thẻ và tên. Đọc to từng thẻ, rồi bấm phím cách để chơi tiếp.</li><li>Có thẻ cùng đủ mà không được bốc: “Những thẻ còn lại đừng buồn, vẫn chơi tiếp chặng sau!”</li><li>Ai thắc mắc: bấm phím K, gõ số thẻ, app chỉ ra thẻ đủ ở số thứ mấy.</li></ul>
  ${dt ? `<h2>5. Quay đại trà</h2><ul><li>Quà: ${dt}.</li><li>Nên quay ${nghi && nghi.dai > 4 ? `sau khi xong chặng “${K.CHANG[nghi.sau.k].ngan}”: từ đó tới chừng số thứ ${nghi.truoc.dau} thường không có ai trúng` : 'giữa hai chặng'}. Bấm phím D, chọn món, bấm phím cách để lật từng trang số trúng.</li><li>Thẻ trúng đại trà vẫn chơi tiếp các chặng sau.</li></ul>` : ''}
  <h2>${dt ? 6 : 5}. Kết thúc</h2><ul><li>In “Danh sách phát quà”: mỗi bộ phận một tờ, có cột ký nhận. In biên bản để các bên ký.</li></ul><blockquote>Quà đã có chủ. Ai trúng xin mang thẻ tới bàn phát quà của bộ phận mình. Xin một tràng pháo tay cho cả hội trường!</blockquote>
  <p class="phim"><b>Phím cách</b> gọi số <b>D</b> quay đại trà <b>K</b> tra thẻ <b>B</b> bày quà <b>F11</b> chiếu toàn màn hình</p>
  </main>` };
}
