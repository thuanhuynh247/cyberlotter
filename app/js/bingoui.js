// Giao diện Bingo: trang In thẻ, sân khấu gọi số, hộp kiểm thẻ và trao quà. Nhận trạng thái và đồ dùng chung từ app.js qua x.
import * as C from './core.js';
import * as B from './bingo.js';
import * as K from './bachang.js';
import { taoChang } from './changui.js';
import { KIEU, MAU_COT, theSvg } from './the.js';
import { thoat } from './ticket.js';

const $ = (id) => document.getElementById(id);
const giam = matchMedia('(prefers-reduced-motion:reduce)');
const nghi = (ms) => new Promise((r) => setTimeout(r, ms));
const BI = { 5: ['b', 'i', 'n', 'g', 'o'], 3: ['b', 'i', 'g'] };
const SO_KHUNG = 67;

export function taoBingo(x) {
  const bg = () => x.tt.bingo, ve = () => x.tt.ve, so3 = (n) => C.hienSo(ve(), n), khoa = () => C.daChoi(x.tt);
  const nut = (o, ds, chon) => { o.innerHTML = (Array.isArray(ds) ? ds : Object.entries(ds)).map(([v, t]) => `<button type="button" role="radio" data-v="${v}" aria-checked="${v === String(chon)}">${t}</button>`).join(''); x.tieuDiem(o); };

  const laCh = () => K.laChang(x.tt), ch = taoChang(x, { veHet: () => veHet() });
  // Đổi luật: ba chặng thì mỗi món quà phải thuộc một chặng, và app tự chốt nên không có kiểu người trúng tự chọn quà
  function doiLuat(v) { const b = bg(); if (b.ra.length) return; b.luat = v === 'kin' || v === 'chang' ? v : +v; if (laCh()) { K.xepChang(x.tt.giai); if (b.cachTrao === 'chon') b.cachTrao = 'lon'; } x.luu(); }

  // ---------- trang In thẻ ----------
  let xemSo = 0, xemVan = 1;
  function veIn(caMau = true) {
    const b = bg(), g = B.khoThe(b.moiTo), n = C.soTo({ ...ve(), moiTo: b.moiTo }), kh = khoa();
    xemSo = Math.min(xemSo, ve().soLuong - 1); xemVan = Math.min(xemVan, b.soVan);
    nut($('bg-co'), [['5', '5 × 5, 75 số'], ['3', '3 × 3 cho bé']], b.co); nut($('bg-soVan'), Object.fromEntries(Array.from({ length: Math.max(B.SO_VAN, b.soVan) }, (_, i) => [i + 1, i + 1])), b.soVan); nut($('bg-moiTo'), { 2: '2 thẻ', 4: '4 thẻ', 6: '6 thẻ' }, b.moiTo);
    $('bg-luatin').value = b.luat; $('bg-luatin').disabled = b.ra.length > 0; for (const o of $('bg-co').children) o.disabled = kh; for (const o of $('bg-soVan').children) o.disabled = +o.dataset.v < b.van;
    for (const o of $('xepChong').children) o.setAttribute('aria-checked', String(!!o.dataset.v === ve().xepChong)); x.tieuDiem($('xepChong'));
    veThe();
    if (caMau) { $('bg-mau').innerHTML = Object.entries(KIEU).map(([k, m]) => `<button type="button" role="radio" data-v="${k}" aria-checked="${k === b.mau}">${theSvg({ ...x.tt, bingo: { ...b, mau: k }, ve: { ...ve(), logo: '' } }, .7, ve().tuSo)}${m.ten}</button>`).join(''); x.tieuDiem($('bg-mau')); }
    const to = [...new Set([0, n - 1])].map((t) => { // hình thu nhỏ tờ đầu và tờ cuối
      const o = C.soTrenTo({ ...ve(), moiTo: b.moiTo }, t).map((so, p) => { if (so === null) return ''; const { x: px, y } = g.o[p]; return `<rect x="${px}" y="${y}" width="${g.rong}" height="${g.cao}" fill="none" stroke="#B98B52"/><text x="${px + g.rong / 2}" y="${y + g.cao / 2}" dominant-baseline="central" text-anchor="middle" font-family="Lexend" font-weight="700" font-size="26" fill="#8A0A0A">${so3(so)}</text>`; }).join('');
      return `<figure style="--tl:${g.rongTo / g.caoTo}"><svg viewBox="0 0 ${g.rongTo} ${g.caoTo}" role="img" aria-label="Tờ ${t + 1}">${o}</svg><figcaption>Tờ ${t + 1}</figcaption></figure>`;
    });
    $('bg-to').innerHTML = to.join(n > 2 ? '<span class="cach">đến</span>' : ''); $('bg-to').classList.toggle('ngang', g.ngang);
    const tongTo = n * b.soVan;
    $('bg-tomtat').innerHTML = `<b>${C.tien(ve().soLuong)} thẻ</b>${b.soVan > 1 ? ` cho mỗi ván, ${b.soVan} ván,` : ''} trên <b>${C.tien(tongTo)} tờ A4</b>${g.ngang ? ' in ngang' : ''}. Mỗi thẻ một bộ số khác nhau, từ thẻ ${so3(ve().tuSo)} đến ${so3(C.soCuoi(ve()))}.`; { const t = viecThe(false).tap; if (t) $('bg-tomtat').innerHTML += ` Bộ lớn nên PDF chia thành <b>${t.length} tập</b>${t.some((q) => q.ten) ? ' theo bộ phận' : ''}, mỗi tập tối đa ${C.TO_MOI_TAP} tờ.`; }
    $('bg-invan').hidden = b.soVan < 2; if (b.soVan > 1) { const cu = $('bg-invan').value; $('bg-invan').innerHTML = `<option value="">Cả ${b.soVan} ván</option>${Array.from({ length: b.soVan }, (_, i) => `<option value="${i + 1}">Chỉ ván ${i + 1}</option>`).join('')}`; $('bg-invan').value = +cu <= b.soVan ? cu : ''; } else $('bg-invan').value = '';
  }
  function veThe() {
    const b = bg(), so = ve().tuSo + xemSo;
    $('bg-the').innerHTML = theSvg(x.tt, B.khoThe(b.moiTo).tiLe, so, x.tt.inTen ? C.nguoiCua(x.tt, so) : null, null, xemVan); $('bg-the').style.setProperty('--tl', B.khoThe(b.moiTo).tiLe);
    $('bg-lat').max = ve().soLuong - 1; $('bg-lat').value = xemSo; $('bg-lat').setAttribute('aria-valuetext', `Thẻ số ${so3(so)}`); $('bg-dau').textContent = so3(ve().tuSo); $('bg-cuoi').textContent = so3(C.soCuoi(ve()));
    $('bg-xemvan').hidden = b.soVan < 2; if (b.soVan > 1) nut($('bg-xemvan'), Object.fromEntries(Array.from({ length: b.soVan }, (_, i) => [i + 1, `Ván ${i + 1}`])), xemVan);
  }
  const doi = (sua, caMau) => { Object.assign(bg(), sua); veIn(caMau); x.luu(); };
  x.chonTrong($('bg-co'), (v) => { if (!khoa()) doi({ co: +v, luat: laCh() ? 'chang' : +v === 3 ? 'kin' : 1 }); });
  x.chonTrong($('bg-soVan'), (v) => { if (+v >= bg().van) doi({ soVan: +v }, false); });
  x.chonTrong($('bg-xemvan'), (v) => { xemVan = +v; veThe(); });
  x.chonTrong($('bg-moiTo'), (v) => doi({ moiTo: +v }, false));
  x.chonTrong($('bg-mau'), (v) => { doi({ mau: v }, false); for (const o of $('bg-mau').children) o.setAttribute('aria-checked', String(o.dataset.v === v)); x.tieuDiem($('bg-mau')); });
  $('bg-lat').addEventListener('input', (e) => { xemSo = +e.target.value; veThe(); });
  $('bg-luatin').addEventListener('change', (e) => { doiLuat(e.target.value); veIn(); });
  const viecThe = (thu) => { const v = +$('bg-invan').value, van = v ? [v] : Array.from({ length: bg().soVan }, (_, i) => i + 1); return { loai: 'the', tt: { ve: ve(), bingo: bg(), nguoi: x.tt.nguoi, inTen: x.tt.inTen }, van, thu, ngang: B.khoThe(bg().moiTo).ngang, ...(thu ? {} : cacTap(van)) }; };
  function cacTap(van) { // bộ lớn: chia tập, mỗi tập một tệp
    const n = C.soTo({ ...ve(), moiTo: bg().moiTo }) * van.length; if (n <= C.TO_MOT_LAN) return {};
    const t = C.chiaTap(ve(), bg().moiTo, x.tt.nguoi), ds = van.flatMap((v) => t.map((q) => ({ ...q, van: v }))); return { tap: ds.map((q, i) => ({ ...q, tep: C.tenTap(ve(), q, i, 'thẻ', van.length > 1 ? `ván ${q.van}` : '') })) };
  }
  $('bg-in').onclick = () => x.inRa($('bg-in'), viecThe(false));
  $('bg-pdf').onclick = () => x.luuPdf($('bg-pdf'), viecThe(false), `Thẻ Bingo ${so3(ve().tuSo)}-${so3(C.soCuoi(ve()))} ${x.tenBo()}`);
  $('bg-thu').onclick = () => x.inRa($('bg-thu'), viecThe(true));

  // ---------- bảng điều khiển ----------
  let henUoc;
  function veLuat() {
    const b = bg(), c3 = laCh(); nut($('bg-thang'), B.LUAT, b.luat); nut($('bg-cach'), c3 ? { lon: B.CACH_TRAO.lon, nho: B.CACH_TRAO.nho, boc: B.CACH_TRAO.boc } : B.CACH_TRAO, b.cachTrao); $('bg-tugoi').closest('label').hidden = c3;
    for (const o of $('bg-thang').children) o.disabled = b.ra.length > 0;
    $('bg-reach').checked = b.hienReach; $('bg-tugoi').checked = b.tuGoi;
    $('bg-nhactrao').textContent = c3 ? { lon: 'Trong mỗi chặng, người đủ trước nhận món lớn trước.', nho: 'Trong mỗi chặng, món nhỏ trao trước, món lớn để cuối.', boc: 'Trong mỗi chặng, máy bốc thăm xem người trúng nhận món nào.' }[b.cachTrao] : { lon: 'Người Bingo đầu tiên nhận món lớn nhất, như thường làm ở Nhật.', nho: 'Trao món nhỏ trước, món lớn nhất để cuối cho hồi hộp.', chon: 'Người Bingo trước được chọn trước trong số quà còn lại.', boc: 'Người Bingo bốc thăm, mỗi phần quà còn lại có cơ hội như nhau.' }[b.cachTrao];
    clearTimeout(henUoc); henUoc = setTimeout(veUoc, 60);
    $('bg-datrao').innerHTML = c3 ? ch.daTrao() : b.trao.length ? `<h2>Đã trao ${b.trao.length} phần</h2><ol>${b.trao.map((t, i) => { const g = x.tt.giai.find((k) => k.id === t.giaiId); return `<li><b>${so3(t.so)}</b><span>${thoat(t.ten || 'Chưa ghi tên')}<small>${thoat(g ? x.tenQua(g) : '')}</small></span>${i === b.trao.length - 1 ? '<button class="chu" id="bg-hoan">Hoàn tác</button>' : ''}</li>`; }).reverse().join('')}</ol>` : '';
    $('bg-vanmoi').hidden = !b.ra.length; $('bg-vanmoi').textContent = `Sang ván ${b.van + 1}`; $('xoa-kq').textContent = 'Xóa kết quả, chơi lại từ đầu';
  }
  let khoaUoc = '', nhoUoc = null;
  function veUoc() {
    if (laCh()) { $('bg-uoc').innerHTML = ch.uoc(); return; }
    const { bingo: b, ve: v } = x.tt, k = [b.hat, b.co, b.van, b.luat, v.tuSo, v.soLuong, x.tt.chuaBan, x.tt.chiCoTen && x.tt.nguoi.filter((q) => q[1]).length, C.tongSuat(x.tt)].join('|');
    if (k !== khoaUoc) { khoaUoc = k; nhoUoc = B.duKien(x.tt); } // tính một lần, không tính lại sau mỗi số gọi
    const d = nhoUoc, o = $('bg-uoc'); if (!d) { o.textContent = 'Thêm phần quà và phát thẻ để xem ước lượng thời gian.'; return; }
    o.textContent = `${C.tien(d.nguoi)} thẻ, ${d.qua} phần quà: người đầu tiên thường Bingo ở số thứ ${d.dau}, trao hết quà ở khoảng số thứ ${d.cuoi}, chừng ${d.phut} phút.${d.qua > d.nguoi ? ' Quà đang nhiều hơn số thẻ.' : d.nguoi >= B.DONG ? ' Đông người thì nhiều thẻ Bingo cùng lúc: nên chọn Ba chặng.' : d.dau <= 6 ? ' Hơi nhanh: nên chọn Hai hàng hoặc Kín thẻ.' : ''}`;
  }
  x.chonTrong($('bg-thang'), (v) => { if (bg().ra.length) return; doiLuat(v); x.veGiai(); veLuat(); veSan(); });
  x.chonTrong($('bg-cach'), (v) => { bg().cachTrao = v; veLuat(); veSan(); x.luu(); });
  $('bg-reach').addEventListener('change', (e) => { bg().hienReach = e.target.checked; veSan(); x.luu(); });
  $('bg-tugoi').addEventListener('change', (e) => { bg().tuGoi = e.target.checked; x.luu(); });
  $('bg-kichban').onclick = () => x.luuPdf($('bg-kichban'), { loai: 'kichban', tt: x.tt }, `Kịch bản Bingo ${x.tenBo()}`);
  $('bg-datrao').addEventListener('click', async (e) => {
    if (e.target.closest('#bg-ds')) { ch.moDs(); return; }
    if (!e.target.closest('#bg-hoan')) return; const t = bg().trao.at(-1);
    if ((await x.hoi(`<h2>Bỏ lần trao cho thẻ ${so3(t.so)}?</h2><p>Phần quà trở lại danh sách, thẻ này được tính là đang chờ nhận.</p>`, [['', 'Giữ lại', 'phu'], ['ok', 'Bỏ lần trao', 'chinh']])) !== 'ok') return;
    bg().trao.pop(); vuaTrao = null; await x.luuNgay(); veHet();
  });
  $('bg-vanmoi').onclick = async () => {
    const b = bg(), ke = b.van + 1, thieu = ke > b.soVan;
    const r = await x.hoi(`<h2>Sang ván ${ke}?</h2><p>Bảng số xóa trắng, quà đã trao giữ nguyên, người đã nhận quà được chơi lại. Ván ${ke} dùng thẻ có in chữ “Ván ${ke}”.</p>${thieu ? `<p class="nhac loi">Bộ thẻ mới chuẩn bị ${b.soVan} ván. Sang trang In thẻ in thêm thẻ ván ${ke} trước khi chơi.</p>` : ''}`, [['', 'Ở lại ván này', 'phu'], ['ok', `Sang ván ${ke}`, 'chinh']]);
    if (r !== 'ok') return;
    b.cu = [...(b.cu || []), b.ra.map((k) => k.so)]; b.ra = []; b.dang = 1; b.van = ke; b.soVan = Math.max(b.soVan, ke); vuaTrao = null; await x.luuNgay(); veHet();
  };

  // ---------- lồng quay ----------
  let khung = null, dangNap = null;
  function napLong() {
    dangNap ||= Promise.all(Array.from({ length: SO_KHUNG }, async (_, i) => { const a = new Image(); a.src = `img/long/${String(i).padStart(2, '0')}.webp`; await a.decode(); return createImageBitmap(a); })).then((ds) => { khung = ds; veKhung(0); }).catch((e) => console.error('Lồng quay', e));
    return dangNap;
  }
  function veKhung(i) { const c = $('bg-long'), k = khung?.[i]; if (!k) return; if (c.width !== k.width) { c.width = k.width; c.height = k.height; } const t = c.getContext('2d'); t.clearRect(0, 0, c.width, c.height); t.drawImage(k, 0, 0); }
  const quayLong = () => (!khung || giam.matches ? nghi(giam.matches ? 0 : 400) : new Promise((xong) => { const t0 = performance.now(); const b = (now) => { const i = Math.min(SO_KHUNG - 1, Math.floor((now - t0) / 1000 * 30)); veKhung(i); if (i < SO_KHUNG - 1) requestAnimationFrame(b); else xong(); }; requestAnimationFrame(b); }));

  // ---------- sân khấu ----------
  let vuaTrao = null, truocReach = 0, truocBingo = 0;
  const mauBi = (co, so) => BI[co][B.cotCua(co, so)];
  const bi = (co, so, lop = '') => `<span class="bi ${lop}"><img src="img/bi-${mauBi(co, so)}.webp" alt=""><i>${B.CO[co].chu[B.cotCua(co, so)]}</i><b>${so}</b></span>`;
  function veBang(an = 0) {
    const b = bg(), { chu, moiCot } = B.CO[b.co], ra = b.ra.map((k) => k.so).filter((k) => k !== an), co = new Set(ra), cuoi = ra.at(-1);
    $('bg-bangso').className = `bg-bangso co${b.co}`; $('bg-bangso').style.setProperty('--cot', moiCot);
    $('bg-bangso').innerHTML = [...chu].map((c, h) => `<div style="--m:${MAU_COT[b.co][h]}"><i>${c}</i>${Array.from({ length: moiCot }, (_, k) => { const n = h * moiCot + k + 1; return `<b class="${co.has(n) ? (n === cuoi ? 'co moi' : 'co') : ''}">${n}</b>`; }).join('')}</div>`).join('');
    $('bg-truoc').innerHTML = ra.length > 1 ? ra.slice(-6, -1).reverse().map((n) => bi(b.co, n)).join('') : '';
    $('bg-lan').textContent = ra.length ? `Số thứ ${ra.length}${b.soVan > 1 ? `, ván ${b.van}` : ''}` : b.soVan > 1 ? `Ván ${b.van}` : '';
  }
  function veGiua() {
    const b = bg(), o = $('bg-giua'), ra = b.ra.at(-1), k = laCh() ? Math.min(3, K.changDang(x.tt)) : 0;
    if (vuaTrao) {
      const g = x.tt.giai.find((k) => k.id === vuaTrao.giaiId);
      o.className = 'bg-giua trao'; o.innerHTML = `<img src="${x.anhCua(g)}" alt=""><p class="ten">${thoat(vuaTrao.ten.split(', ')[0] || `Thẻ số ${so3(vuaTrao.so)}`)}</p><p>${thoat([vuaTrao.ten ? `Thẻ ${so3(vuaTrao.so)} nhận` : 'Nhận', x.tenQua(g)].join(' '))}</p>`;
    } else if (ra) { o.className = 'bg-giua so'; o.innerHTML = bi(b.co, ra.so); } else {
      o.className = 'bg-giua cho'; o.innerHTML = `<img src="img/chu-bingo.svg" alt="Bingo"><p>${k ? `${K.CHANG[k].ten}: ${K.CHANG[k].du}` : `${{ 1: 'Đủ một hàng ngang, dọc hoặc chéo', 2: 'Đủ hai hàng ngang, dọc hoặc chéo', kin: 'Khoanh kín cả thẻ' }[b.luat]} là Bingo`}</p>`;
    }
  }
  function veDem(s) {
    $('bg-san').classList.toggle('ba', laCh()); if (laCh()) return ch.veDem();
    s ||= B.soat(x.tt); $('bg-kiem').textContent = 'Kiểm thẻ'; $('bg-dt').hidden = true; $('bg-obingo').querySelector('span').textContent = 'Bingo';
    const b = bg(), con = B.quaCon(x.tt), ke = B.quaKeTiep(x.tt);
    $('bg-oreach').hidden = !b.hienReach; $('bg-nr').textContent = C.tien(s.reach.length); $('bg-nb').textContent = C.tien(s.bingo.length);
    $('bg-oreach').classList.toggle('co', s.reach.length > 0); $('bg-obingo').classList.toggle('co', s.bingo.length > 0);
    $('bg-qua').innerHTML = !con ? '<span>Đã trao hết quà. Lưu biên bản ở bảng bên trái.</span>' : ke ? `<img src="${x.anhCua(ke)}" alt=""><span><small>Bingo kế tiếp nhận</small>${thoat(x.tenQua(ke))}</span>` : `<span><small>Còn ${con} phần quà</small>${b.cachTrao === 'boc' ? 'Người Bingo bốc thăm' : 'Người Bingo tự chọn'}</span>`;
    $('bg-goi').disabled = x.dangQuay || !con || b.ra.length >= B.CO[b.co].tong;
    $('bg-kiem').disabled = x.dangQuay || !b.ra.length; $('bg-kiem').classList.toggle('gap', s.bingo.length > 0);
    return s;
  }
  function veSan() { veBang(); veGiua(); const s = veDem(); if (laCh()) truocReach = s.reach; else { truocReach = s.reach.length; truocBingo = s.bingo.length; } }
  function veHet() { x.veGiai(); x.veBan(); veLuat(); veSan(); x.veBay(); $('xoa-kq').hidden = !khoa(); }

  let henHieu;
  function hieu(loai, chu) { // băng rôn リーチ hoặc ビンゴ chạy ngang sân khấu
    const o = $('bg-hieu'); clearTimeout(henHieu); o.className = `bg-hieu ${loai}`; void o.offsetWidth;
    o.innerHTML = `<img src="img/chu-${loai}.svg" alt=""><div><b>${loai === 'reach' ? 'Reach!' : 'Bingo!'}</b><span>${chu}</span></div>`; o.classList.add('hien');
    const lau = loai === 'reach' ? 2600 : 3000; henHieu = setTimeout(() => o.classList.remove('hien'), lau); return nghi(giam.matches ? 0 : lau);
  }

  async function goi() {
    if ($('m-quay').hidden || document.querySelector('dialog[open]')) return;
    if (ch.mo) { ch.tiep(); return; }
    if (x.dangQuay) return;
    if (x.bay) { x.vaoChoi(); return; }
    if (C.thongKe(x.tt).loi.length) { x.bao('Sửa lại danh sách thẻ chưa phát trước khi gọi số.'); $('chuaBan').focus(); return; }
    if ($('bg-goi').disabled) return;
    const b = bg(), so = B.goiSo(x.tt); if (!so) return;
    x.dangQuay = true; vuaTrao = null; b.ra.push({ so, luc: new Date().toISOString() }); const trung = laCh() ? K.chot(x.tt) : null; // số gọi và người trúng ghi xuống máy trước khi bóng hiện ra
    $('bg-goi').disabled = $('bg-kiem').disabled = $('bg-dt').disabled = true; await x.luuNgay();
    if (!laCh()) { x.veGiai(); x.veBan(); veLuat(); } $('bg-hieu').classList.remove('hien'); $('bg-giua').classList.add('ra');
    await quayLong();
    $('bg-giua').className = 'bg-giua so roi'; $('bg-giua').innerHTML = bi(b.co, so); $('bg-doc').textContent = B.goiTen(b.co, so);
    await nghi(giam.matches ? 0 : 620);
    if (laCh()) { // công bố xong mới cập nhật bảng điều khiển, để màn chiếu không lộ kết quả sớm
      const truoc = truocReach; x.dangQuay = false; veBang(); $('xoa-kq').hidden = false;
      if (trung) { $('bg-goi').disabled = true; hieu('bingo', `${trung.trung.length > 1 ? `${C.tien(trung.trung.length)} thẻ trúng` : 'Có một thẻ trúng'} chặng ${K.CHANG[trung.chang].ngan.toLowerCase()}`); x.dangQuay = true; await nghi(giam.matches ? 0 : 1900); await ch.congBo(trung); truocReach = 0; return; }
      const s = veDem(); x.veBan(); veLuat(); truocReach = s.reach; $('bg-goi').focus({ focusVisible: false }); if (b.hienReach && !truoc && s.reach > 0) hieu('reach', `${s.reach > 1 ? `${C.tien(s.reach)} thẻ` : 'Có một thẻ'} chỉ còn thiếu một số, mời đứng lên`); return;
    }
    const s = B.soat(x.tt), themBingo = s.bingo.length > truocBingo, reachDau = b.hienReach && !truocReach && s.reach.length > 0;
    x.dangQuay = false; veBang(); veDem(s); truocBingo = s.bingo.length; truocReach = s.reach.length; $('xoa-kq').hidden = false;
    $('bg-goi').focus({ focusVisible: false });
    if (themBingo) { x.hu.mung(false); const cho = hieu('bingo', `${s.bingo.length > 1 ? `${s.bingo.length} thẻ` : 'Có một thẻ'} đã đủ hàng, mời giơ tay hô to`); if (b.tuGoi) { await cho; if (!x.dangQuay && !document.querySelector('dialog[open]') && !$('m-quay').hidden) moKiem(true); } } else if (reachDau) hieu('reach', `${s.reach.length > 1 ? `${s.reach.length} thẻ` : 'Có một thẻ'} chỉ còn thiếu một số, mời đứng lên`);
  }
  $('bg-goi').onclick = goi; $('bg-kiem').onclick = () => moKiem(bg().tuGoi);

  // ---------- kiểm thẻ, trao quà ----------
  const H = $('hop-bg'); let soKiem = null, hienCho = false, thuTu = null, quaChon = '', dangBoc = false;
  function moKiem(hien = false) {
    if (x.dangQuay || !bg().ra.length) return;
    soKiem = null; hienCho = hien; thuTu = null; quaChon = ''; $('bk-so').value = ''; veKiem(); H.showModal(); $('bk-so').focus();
    if (!laCh() && hien && B.soat(x.tt).bingo.length === 1) kiem(B.soat(x.tt).bingo[0]);
  }
  function kiem(so) { soKiem = so; if (laCh()) { $('bk-so').value = so3(so); ch.tra(so); return; } const k = B.quaKeTiep(x.tt); quaChon = k ? k.id : ''; $('bk-so').value = Number.isInteger(so) ? so3(so) : ''; veKiem(); }
  function veKiem() {
    $('bk-ten').textContent = laCh() ? 'Tra thẻ' : 'Kiểm thẻ'; $('bk-tim').querySelector('button').textContent = laCh() ? 'Tra' : 'Kiểm'; if (laCh()) { ch.tra(soKiem); return; }
    const { bingo: cho } = B.soat(x.tt), ds = thuTu ? thuTu.filter((n) => cho.includes(n)) : cho;
    $('bk-cho').innerHTML = !cho.length ? '<span>Chưa có thẻ nào Bingo mà chưa nhận quà.</span>' : `<span>${cho.length > 1 ? `Có ${cho.length} thẻ Bingo đang chờ nhận quà.` : 'Có một thẻ Bingo đang chờ nhận quà.'}</span>${hienCho ? ds.slice(0, 40).map((n, i) => `<button type="button" class="the" data-so="${n}" aria-pressed="${n === soKiem}">${thuTu ? `${i + 1}. ` : ''}${so3(n)}</button>`).join('') : '<button type="button" class="chu" data-v="hien">Hiện số thẻ</button>'}${cho.length > 1 && !thuTu ? '<button type="button" class="chu" data-v="xep">Để app xếp thứ tự</button>' : ''}${cho.length > 1 && !thuTu ? '<small>Hoặc oẳn tù tì để chọn ai nhận trước.</small>' : ''}`;
    const p = $('bk-phai'), t = $('bk-the');
    if (soKiem === null) { t.innerHTML = ''; p.innerHTML = '<p class="bk-moi">Gõ số in ở góc thẻ mà người chơi vừa mang lên, app dò lại từng ô với các số đã gọi.</p>'; return; }
    const k = B.kiemThe(x.tt, soKiem);
    if (k.loi) { t.innerHTML = ''; p.innerHTML = `<h3 class="bk-kq sai">Không có thẻ này</h3><p>Thẻ của chương trình chạy từ ${so3(ve().tuSo)} đến ${so3(C.soCuoi(ve()))}.</p>`; return; }
    const ng = C.nguoiCua(x.tt, soKiem), co = bg().co, thieu = (k.cho.length ? k.cho : k.gan).map((n) => B.goiTen(co, n));
    t.innerHTML = theSvg({ ...x.tt, ve: { ...ve(), ghiChu: '' } }, .72, soKiem, ng, { daRa: B.daRaSet(bg()), xong: k.xong, cho: k.trung ? [] : k.cho });
    const luuY = k.chuaPhat ? '<p class="nhac loi">Thẻ này đang nằm trong danh sách chưa phát. Kiểm lại danh sách nếu đã phát rồi.</p>' : '';
    if (k.nhan) { const g = x.tt.giai.find((q) => q.id === k.nhan.giaiId); p.innerHTML = `<h3 class="bk-kq">Thẻ này đã nhận quà</h3><p>${thoat([k.nhan.ten, g ? x.tenQua(g) : ''].filter(Boolean).join(', '))}. Mỗi thẻ nhận một phần trong một ván.</p>`; return; }
    if (!k.trung) { p.innerHTML = `<h3 class="bk-kq sai">Chưa Bingo</h3><p>${k.cho.length ? `Còn thiếu <b>${thieu.join('</b> hoặc <b>')}</b>. Mời về chỗ, thẻ này đang Reach.` : `Hàng gần nhất còn thiếu <b>${thieu.slice(0, 6).join('</b>, <b>')}</b>${thieu.length > 6 ? '…' : ''}. Mời về chỗ dò lại và chơi tiếp.`}</p>${luuY}`; return; }
    const con = B.giaiCon(x.tt).reverse(), boc = bg().cachTrao === 'boc';
    p.innerHTML = `<h3 class="bk-kq dung">Đúng Bingo</h3>${luuY}<label for="bk-ten-n">Người nhận</label><input id="bk-ten-n" maxlength="170" value="${thoat(C.tenDu(ng))}" placeholder="Họ tên, lớp hoặc bộ phận">
      ${con.length ? `<p class="bk-q">${boc ? 'Bốc thăm một trong các phần quà còn lại' : bg().cachTrao === 'chon' ? 'Mời chọn một phần quà' : 'Phần quà'}</p><div class="bk-qua" id="bk-qua">${con.map(({ g, con: n }) => `<button type="button" data-g="${g.id}" aria-pressed="${g.id === quaChon}"><img src="${x.anhCua(g)}" alt=""><span>${thoat(x.tenQua(g))}<small>còn ${n}</small></span></button>`).join('')}</div>
      <div class="nut"><button type="button" class="chu" id="bk-chuaphat">Thẻ này chưa phát</button>${boc ? '<button type="button" class="phu" id="bk-boc">Bốc thăm</button>' : ''}<button type="button" class="chinh" id="bk-trao" ${quaChon ? '' : 'disabled'}>Trao quà</button></div>` : '<p>Đã trao hết quà. Thêm giải ở bảng bên trái nếu muốn tặng thêm.</p>'}`;
  }
  $('bk-tim').addEventListener('submit', (e) => { e.preventDefault(); const n = parseInt($('bk-so').value, 10); if (Number.isFinite(n)) kiem(n); });
  $('bk-so').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, ''); });
  $('bk-dong').onclick = () => H.close(); H.addEventListener('cancel', (e) => { if (dangBoc) e.preventDefault(); });
  H.addEventListener('close', () => { veHet(); $('bg-goi').focus({ focusVisible: false }); });
  $('bk-cho').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || dangBoc) return;
    if (b.dataset.so) kiem(+b.dataset.so); if (b.dataset.v === 'hien') { hienCho = true; veKiem(); } if (b.dataset.v === 'xep') { thuTu = B.xaoTron(B.soat(x.tt).bingo); hienCho = true; kiem(thuTu[0]); }
  });
  const chonQua = (id) => { quaChon = id; for (const q of $('bk-qua').children) q.setAttribute('aria-pressed', String(q.dataset.g === id)); $('bk-trao').disabled = !id; };
  $('bk-phai').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || dangBoc) return;
    if (b.dataset.g) { if (bg().cachTrao !== 'boc') chonQua(b.dataset.g); return; }
    if (b.id === 'bk-chuaphat') { x.tt.chuaBan = [x.tt.chuaBan.trim().replace(/[,;]+$/, ''), soKiem].filter((q) => q !== '').join(', '); $('chuaBan').value = x.tt.chuaBan; soKiem = null; $('bk-so').value = ''; veKiem(); x.luu(); return; }
    if (b.id === 'bk-boc') { // chạy sáng qua các món rồi dừng ở món bốc được
      const g = B.bocQua(x.tt), o = [...$('bk-qua').children], dich = o.findIndex((q) => q.dataset.g === g.id); dangBoc = true; b.disabled = true;
      if (o.length > 1 && !giam.matches) { const tong = o.length * Math.ceil(16 / o.length) + dich; for (let i = 0; i <= tong; i++) { chonQua(o[i % o.length].dataset.g); $('bk-trao').disabled = true; await nghi(55 + 260 * (i / tong) ** 4); } }
      chonQua(g.id); dangBoc = false; b.hidden = true; return;
    }
    if (b.id === 'bk-trao') {
      const g = x.tt.giai.find((q) => q.id === quaChon), k = B.kiemThe(x.tt, soKiem); if (!g || !k.trung || k.nhan || C.daTrung(x.tt, g.id) >= g.soLuong) return;
      vuaTrao = { so: soKiem, giaiId: g.id, ten: $('bk-ten-n').value.trim().slice(0, 170), luot: bg().ra.length, van: bg().van, luc: new Date().toISOString() };
      bg().trao.push(vuaTrao); await x.luuNgay(); H.close(); $('bg-hieu').classList.remove('hien'); x.hu.mung(x.lonNhat(g));
    }
  });
  H.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'bk-ten-n') { e.preventDefault(); $('bk-trao')?.click(); } });

  return { veIn, veSan, veHet, veLuat, goi, moDaiTra: ch.moDaiTra, moKiem: () => { if (!x.bay && !ch.mo) moKiem(bg().tuGoi); }, napLong, moi() { ch.dong(); vuaTrao = null; xemSo = 0; xemVan = 1; } };
}
