// Giao diện Bingo ba chặng: bảng người trúng phủ sân khấu, quay đại trà, tra thẻ, danh sách trúng. Bingoui.js gọi vào đây khi luật là 'chang'.
import * as C from './core.js';
import * as B from './bingo.js';
import * as K from './bachang.js';
import { theSvg } from './the.js';
import { thoat } from './ticket.js';

const $ = (id) => document.getElementById(id);
const giam = matchMedia('(prefers-reduced-motion:reduce)');
const nghi = (ms) => new Promise((r) => setTimeout(r, giam.matches ? 0 : ms));
const MUC = { 1: 'Chặng một: một hàng', 2: 'Chặng hai: hai hàng', 3: 'Chặng ba: kín thẻ', 0: 'Quay đại trà' };
export const chonChang = (g, khoa) => `<select class="chang" data-k="chang" aria-label="Trao ${thoat(g.ten)} ở đâu" ${khoa ? 'disabled' : ''}>${[1, 2, 3, 0].map((k) => `<option value="${k}" ${k === (g.chang || 0) ? 'selected' : ''}>${MUC[k]}</option>`).join('')}</select>`;

export function taoChang(x, ngoai) {
  const bg = () => x.tt.bingo, so3 = (n) => C.hienSo(x.tt.ve, n), giai = (id) => x.tt.giai.find((g) => g.id === id), tenGiai = (id) => { const g = giai(id); return g ? x.tenQua(g) : ''; };

  // ---------- chữ trên bảng điều khiển ----------
  let khoaUoc = '', nhoUoc = null;
  function uoc() {
    const { bingo: b, ve: v } = x.tt, k = [b.hat, b.co, b.van, v.tuSo, v.soLuong, x.tt.chuaBan, x.tt.chiCoTen && x.tt.nguoi.filter((q) => q[1]).length, x.tt.giai.map((g) => `${g.chang}:${g.soLuong}`)].join('|');
    if (k !== khoaUoc) { khoaUoc = k; nhoUoc = K.uocChang(x.tt); }
    const d = nhoUoc; if (!d) return 'Xếp quà vào ít nhất một chặng để xem ước lượng thời gian.';
    const co = d.cac.filter((q) => q.suat), khe = co.slice(1).map((q, i) => [q.dau - co[i].cuoi, co[i]]).sort((p, q) => q[0] - p[0])[0];
    return `<b>${C.tien(d.nguoi)} thẻ, chừng ${d.phut} phút.</b><ul>${d.cac.map((q) => `<li>${K.CHANG[q.k].ngan}: ${q.suat ? `${C.tien(q.suat)} quà, ${q.dau === q.cuoi ? `trúng khoảng số thứ ${q.cuoi}` : `trúng từ khoảng số thứ ${q.dau} đến ${q.cuoi}`}` : 'chưa có quà, app bỏ qua chặng này'}</li>`).join('')}<li>Quay đại trà: ${d.daiTra ? `${C.tien(d.daiTra)} quà${khe && khe[0] > 4 ? `, nên quay khi vừa xong “${K.CHANG[khe[1].k].ngan}”` : ''}` : 'chưa có quà'}</li></ul>`;
  }
  function daTrao() {
    const n = C.daQuay(x.tt), s = K.soatChang(x.tt), dt = bg().trao.filter((t) => t.chang === 0 && !t.vang).length;
    return n || bg().trao.length ? `<h2>Đã trúng ${C.tien(n)} thẻ</h2><p class="nhac">${[...s.cac.filter((c) => c.suat).map((c) => `${K.CHANG[c.k].ngan} ${c.da}/${c.suat}`), dt ? `đại trà ${C.tien(dt)}` : ''].filter(Boolean).join(', ')}.</p><button class="phu" id="bg-ds">Danh sách trúng, phát quà</button>` : '';
  }

  // ---------- sân khấu: ba bậc chặng, số đếm ----------
  function veBac(s) {
    $('bg-chang').innerHTML = s.cac.filter((c) => c.suat).map((c) => `<li class="${c.k === s.k ? 'dang' : c.k < s.k ? 'qua' : ''}"><b>${K.CHANG[c.k].ngan}</b><span>${c.k < s.k ? 'Đã đủ người' : `${c.da} / ${C.tien(c.suat)}`}</span></li>`).join('');
  }
  function veDem() {
    const s = K.soatChang(x.tt), c = s.cac[s.k - 1], dt = K.daiTraCon(x.tt), b = bg(), xong = s.k > 3;
    $('bg-oreach').hidden = !b.hienReach || xong; $('bg-nr').textContent = C.tien(s.reach); $('bg-oreach').classList.toggle('co', s.reach > 0);
    $('bg-nb').textContent = xong ? C.tien(C.daQuay(x.tt)) : `${c.da}/${C.tien(c.suat)}`; $('bg-obingo').querySelector('span').textContent = 'Đã trúng'; $('bg-obingo').classList.remove('co');
    const ds = xong ? [] : x.tt.giai.filter((g) => g.chang === s.k && C.daTrung(x.tt, g.id) < g.soLuong), ke = b.cachTrao === 'boc' ? null : b.cachTrao === 'nho' ? ds[0] : ds.at(-1);
    $('bg-qua').innerHTML = xong ? `<span>${dt ? 'Đủ người cả ba chặng. Còn quà quay đại trà.' : 'Đã trao hết quà. In danh sách phát quà ở bảng bên trái.'}</span>` : ke ? `<img src="${x.anhCua(ke)}" alt=""><span><small>${K.CHANG[s.k].ngan} kế tiếp nhận</small>${thoat(x.tenQua(ke))}</span>` : `<span><small>${K.CHANG[s.k].ngan}</small>Bốc thăm trong ${ds.length} món</span>`;
    $('bg-goi').disabled = x.dangQuay || xong || b.ra.length >= B.CO[b.co].tong; $('bg-kiem').disabled = x.dangQuay || !b.ra.length; $('bg-kiem').classList.remove('gap'); $('bg-kiem').textContent = 'Tra thẻ';
    $('bg-dt').hidden = !dt; $('bg-dt').disabled = x.dangQuay; $('bg-dt').textContent = `Quay đại trà ${C.tien(dt)} quà`;
    veBac(s); return s;
  }

  // ---------- bảng người trúng ----------
  const O = $('bg-trung'); let trang = [], dangTrang = 0, dangChay = false, veTrang = null;
  const luoi = (n) => [[1, 1, 1], [2, 2, 1], [3, 3, 1], [4, 2, 2], [6, 3, 2], [8, 4, 2], [12, 4, 3], [20, 5, 4], [30, 6, 5], [40, 8, 5]].find((k) => n <= k[0]) || [50, 10, 5];
  const o1 = (t, qua) => { const p = x.tt.nguoi.length ? C.nguoiCua(x.tt, t.so) : null; return `<div class="o" data-so="${t.so}"><b>${so3(t.so)}</b>${p ? `<span>${thoat(p.ten)}</span>${p.bp ? `<small>${thoat(p.bp)}</small>` : ''}` : ''}${qua ? `<em>${thoat(qua)}</em>` : ''}</div>`; };
  function dat(ds, qua) { // qua(t): chữ phần quà dưới mỗi ô, rỗng nếu cả trang cùng một món
    const [, cot, hang] = luoi(ds.length), l = $('bt-luoi'); l.style.setProperty('--cot', cot); l.style.setProperty('--hang', Math.min(hang, Math.ceil(ds.length / cot))); l.classList.toggle('day', cot >= 8); l.innerHTML = ds.map((t) => o1(t, qua?.(t))).join('');
  }
  const mung = (lon) => { $('san').classList.remove('da-trung'); void $('san').offsetWidth; $('san').classList.add('da-trung'); x.hu.mung(lon); }; // pháo giấy tan sớm để số trúng không bị che
  const nut = () => { $('bt-tiep').textContent = dangTrang < trang.length - 1 ? `Trang kế, ${dangTrang + 2} trên ${trang.length}` : 'Chơi tiếp'; $('bt-tiep').disabled = dangChay; if (!dangChay) $('bt-tiep').focus({ focusVisible: false }); };
  async function lat(i) { dangTrang = i; dangChay = x.dangQuay = true; nut(); await veTrang(trang[i], i); dangChay = x.dangQuay = false; nut(); }
  function tiep() { if (O.hidden) return false; if (dangChay) return true; if (dangTrang < trang.length - 1) lat(dangTrang + 1); else { O.hidden = true; $('san').classList.remove('da-trung'); ngoai.veHet(); $('bg-goi').focus({ focusVisible: false }); } return true; }
  $('bt-tiep').onclick = tiep;
  const chia = (ds, n) => Array.from({ length: Math.ceil(ds.length / n) }, (_, i) => ds.slice(i * n, i * n + n));
  function mo(anh, ten, phu, chan) { $('bt-anh').hidden = !anh; if (anh) $('bt-anh').src = anh; $('bt-ten').textContent = ten; $('bt-phu').textContent = phu; $('bt-chan').textContent = chan; $('bg-hieu').classList.remove('hien'); O.hidden = false; }

  /** Công bố người trúng một chặng. k là kết quả của K.chot. */
  async function congBo(k) {
    const { trung, hoa, chang } = k, mon = new Set(trung.map((t) => t.giaiId)), mot = mon.size === 1 ? giai(trung[0].giaiId) : null, sang = K.changDang(x.tt), boc = hoa && hoa.so.length <= 40, luot = hoa?.luot || trung[0].luot;
    const doc = `Số thứ ${luot}, ${B.goiTen(bg().co, bg().ra[luot - 1].so)}. `, thang = new Map(trung.map((t) => [t.so, t]));
    mo(mot && x.anhCua(mot), `${K.CHANG[chang].ngan}${mot ? `: ${x.tenQua(mot)}` : ''}`, doc + (hoa ? `${C.tien(hoa.so.length)} thẻ cùng đủ, còn ${hoa.suat} suất nên máy bốc thăm.` : trung.length > 1 ? `${trung.length} thẻ trúng.` : 'Một thẻ trúng.'),
      `${k.het ? (sang < 4 ? `Đủ người ${K.CHANG[chang].ngan.toLowerCase()}. Từ số sau: ${K.CHANG[sang].du}.` : 'Đủ người cả ba chặng.') : `Còn ${K.conChang(x.tt, chang)} suất ${K.CHANG[chang].ngan.toLowerCase()}.`}${hoa && sang < 4 ? ' Thẻ chưa được bốc vẫn chơi tiếp.' : ''}`);
    const ds = boc ? [...trung.filter((t) => !hoa.so.includes(t.so)), ...hoa.so.map((so) => ({ so }))] : trung; trang = chia(ds, 40);
    veTrang = async (tr, i) => {
      dat(tr, (t) => (mot ? '' : tenGiai(thang.get(t.so)?.giaiId))); const o = [...$('bt-luoi').children];
      if (boc && i === 0) { // chạy sáng quanh các thẻ hòa rồi khóa dần
        o.forEach((e) => { if (hoa.so.includes(+e.dataset.so)) e.classList.add('cho'); }); const cho = o.filter((e) => e.classList.contains('cho'));
        for (let n = 0; n < 24 && !giam.matches; n++) { const co = new Set(B.xaoTron(cho).slice(0, hoa.suat)); cho.forEach((e) => e.classList.toggle('sang', co.has(e))); await nghi(70 + n * n * .32); }
        cho.forEach((e) => e.classList.remove('sang', 'cho'));
      }
      o.forEach((e) => e.classList.add(thang.has(+e.dataset.so) ? 'trung' : 'truot')); mung(chang === 3); await nghi(350);
    };
    await lat(0);
  }
  /** Công bố một đợt quay đại trà. */
  async function congBoDaiTra(r) {
    mo(x.anhCua(r.g), `${C.tien(r.trung.length)} ${x.tenQua(r.g)}`, `Quay đại trà đợt ${r.dot}. Số thẻ xếp từ nhỏ đến lớn.${r.thieu ? ` Chỉ còn ${C.tien(r.trung.length)} thẻ chưa trúng nên dư ${C.tien(r.thieu)} phần.` : ''}`, 'Ai có số thẻ trên màn hình thì mang thẻ tới bàn phát quà.'); trang = chia(r.trung, x.tt.nguoi.length ? 40 : 50);
    veTrang = async (tr, i) => { // các con số chạy rồi dừng lần lượt
      dat(tr); const o = [...$('bt-luoi').children], b = o.map((e) => e.firstChild), dich = tr.map((t) => so3(t.so)), n = dich[0].length, chay = i ? 450 : 1500, cach = Math.min(45, 900 / o.length); $('bt-luoi').classList.add('chay');
      if (!giam.matches) await new Promise((xong) => { const t0 = performance.now(), buoc = (now) => { let con = false; b.forEach((e, j) => { const het = now - t0 > chay + j * cach; e.textContent = het ? dich[j] : String(Math.floor(Math.random() * 10 ** n)).padStart(n, '0'); o[j].classList.toggle('trung', het); if (!het) con = true; }); if (con) requestAnimationFrame(buoc); else xong(); }; requestAnimationFrame(buoc); });
      o.forEach((e, j) => { b[j].textContent = dich[j]; e.classList.add('trung'); }); $('bt-luoi').classList.remove('chay'); if (!i) mung(false);
    };
    await lat(0);
  }

  // ---------- hộp quay đại trà ----------
  const D = $('hop-dt'); let monDt = '';
  function moDaiTra() {
    if (!K.laChang(x.tt) || x.dangQuay || !O.hidden || $('bg-dt').hidden) return;
    const ds = K.daiTra(x.tt); if (!ds.length) return; monDt = ds[0].g.id; veDt(true); D.returnValue = ''; D.showModal(); $('dt-quay').focus();
  }
  function veDt(datSo) {
    const ds = K.daiTra(x.tt), c = ds.find((k) => k.g.id === monDt), da = new Set(bg().trao.map((t) => t.so)), con = B.theThamGia(x.tt).filter((n) => !da.has(n)).length;
    $('dt-mon').innerHTML = ds.map(({ g, con: n }) => `<button type="button" role="radio" data-v="${g.id}" aria-checked="${g.id === monDt}"><img src="${x.anhCua(g)}" alt=""><span>${thoat(x.tenQua(g))}<small>còn ${C.tien(n)}</small></span></button>`).join(''); x.tieuDiem($('dt-mon'));
    if (datSo) $('dt-so').value = Math.min(c.con, con); $('dt-nhac').textContent = `${C.tien(con)} thẻ chưa trúng phần nào đang được quay. Thẻ trúng đại trà vẫn chơi tiếp các chặng.`;
  }
  x.chonTrong($('dt-mon'), (v) => { monDt = v; veDt(true); });
  $('dt-so').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, ''); });
  $('dt-form').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'dt-so') { e.preventDefault(); D.close('quay'); } });
  D.addEventListener('close', async () => {
    if (D.returnValue !== 'quay') return; const r = K.quayDaiTra(x.tt, monDt, C.soNguyen($('dt-so').value, 1, C.SUAT_TOI_DA, 1)); if (!r) return;
    x.dangQuay = true; await x.luuNgay(); if (x.bay) { x.dangQuay = false; x.vaoChoi(); } await congBoDaiTra(r);
  });
  $('bg-dt').onclick = moDaiTra;

  // ---------- tra một thẻ ----------
  function tra(so) {
    const p = $('bk-phai'), t = $('bk-the'); $('bk-cho').innerHTML = '<span>Gõ số thẻ để xem thẻ đó trúng gì, đủ hàng ở số thứ mấy.</span>';
    if (so === null) { t.innerHTML = ''; p.innerHTML = '<p class="bk-moi">Dùng khi có người thắc mắc, hoặc bàn phát quà cần đối chiếu.</p>'; return; }
    const k = K.traThe(x.tt, so); if (k.loi) { t.innerHTML = ''; p.innerHTML = `<h3 class="bk-kq sai">Không có thẻ này</h3><p>Thẻ của chương trình chạy từ ${so3(x.tt.ve.tuSo)} đến ${so3(C.soCuoi(x.tt.ve))}.</p>`; return; }
    const ng = C.nguoiCua(x.tt, so), co = bg().co, hoa = bg().hoa.filter((h) => h.van === bg().van && h.so.includes(so)), nhan = k.nhan.filter((q) => !q.vang), dg = [];
    t.innerHTML = theSvg({ ...x.tt, ve: { ...x.tt.ve, ghiChu: '' } }, .72, so, ng, { daRa: B.daRaSet(bg()), xong: k.xong, cho: k.cho });
    for (const c of [1, 2, 3]) if (k.du[c - 1]) dg.push(`Đủ ${K.CHANG[c].ngan.toLowerCase()} ở số thứ ${k.du[c - 1]}${nhan.some((q) => q.chang === c) ? ', đã trúng' : hoa.some((h) => h.chang === c) ? ', cùng lúc với nhiều thẻ khác và không được bốc thăm' : K.suatChang(x.tt, c) && c < k.k ? ', khi chặng này đã đủ người' : ''}.`);
    if (k.k < 4 && !nhan.some((q) => q.chang)) { const thieu = (k.cho.length ? k.cho : k.gan).map((n) => B.goiTen(co, n)); dg.push(`${K.CHANG[k.k].ngan}: ${k.cho.length ? `đang Reach, còn thiếu ${thieu.join(' hoặc ')}` : `còn thiếu ${thieu.slice(0, 6).join(', ')}${thieu.length > 6 ? '…' : ''}`}.`); }
    p.innerHTML = `<h3 class="bk-kq${nhan.length ? ' dung' : ''}">${nhan.length ? 'Đã trúng' : k.nhan.length ? 'Đã báo vắng mặt' : 'Chưa trúng'}</h3>${ng ? `<p><b>${thoat(C.tenDu(ng))}</b></p>` : ''}${nhan.map((q) => `<p><b>${thoat(tenGiai(q.giaiId))}</b>, ${K.nhanChang(q.chang).toLowerCase()}</p>`).join('')}${dg.map((d) => `<p>${d}</p>`).join('')}${k.chuaPhat ? '<p class="nhac loi">Thẻ này đang nằm trong danh sách chưa phát nên không được tính.</p>' : ''}`;
  }

  // ---------- danh sách trúng ----------
  const H = $('hop-ds'); let loc = '';
  const LOC = { '': 'Tất cả', 1: 'Một hàng', 2: 'Hai hàng', 3: 'Kín thẻ', 0: 'Đại trà', vang: 'Vắng mặt' };
  const khop = (t) => (loc === '' ? true : loc === 'vang' ? !!t.vang : !t.vang && String(t.chang) === loc);
  const boDau = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
  function veDs() {
    const q = boDau($('ds-tim').value.trim()), tat = bg().trao, dem = (v) => { const cu = loc; loc = v; const n = tat.filter(khop).length; loc = cu; return n; };
    $('ds-loc').innerHTML = Object.entries(LOC).sort((p, r) => ['', '1', '2', '3', '0', 'vang'].indexOf(p[0]) - ['', '1', '2', '3', '0', 'vang'].indexOf(r[0])).map(([v, t]) => [v, t, dem(v)]).filter(([v, , n]) => n || v === '').map(([v, t, n]) => `<button type="button" class="the" data-v="${v}" aria-pressed="${v === loc}">${t} ${C.tien(n)}</button>`).join('');
    const ds = tat.map((t, i) => [t, i]).filter(([t]) => khop(t) && (!q || boDau(`${so3(t.so)} ${t.ten} ${tenGiai(t.giaiId)}`).includes(q))).sort((p, r) => p[0].so - r[0].so);
    $('ds-hang').innerHTML = ds.slice(0, 300).map(([t, i]) => `<tr class="${t.vang ? 'vang' : ''}"><td class="so">${so3(t.so)}</td><td>${thoat(t.ten || '')}</td><td>${thoat(tenGiai(t.giaiId))}</td><td>${K.nhanChang(t.chang)}${t.chang ? `, số thứ ${t.luot}` : `, đợt ${t.dot}`}</td><td><button type="button" class="chu" data-i="${i}">${t.vang ? 'Có mặt' : 'Vắng mặt'}</button></td></tr>`).join('');
    $('ds-dem').textContent = !ds.length ? 'Không có thẻ nào khớp.' : ds.length > 300 ? `Đang hiện 300 trong ${C.tien(ds.length)} thẻ, gõ để tìm.` : '';
    $('ds-in').disabled = $('ds-pdf').disabled = $('ds-excel').disabled = !tat.length;
  }
  function moDs() { if (x.dangQuay) return; loc = ''; $('ds-tim').value = ''; veDs(); H.showModal(); $('ds-tim').focus(); }
  $('ds-tim').addEventListener('input', veDs); $('ds-dong').onclick = () => H.close(); H.addEventListener('close', ngoai.veHet);
  $('ds-loc').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { loc = b.dataset.v; veDs(); } });
  $('ds-hang').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return; const t = bg().trao[+b.dataset.i];
    if (t.vang) { if (K.boVang(x.tt, t)) { await x.luuNgay(); veDs(); } else x.bao('Suất này đã có người khác nhận.'); return; }
    if ((await x.hoi(`<h2>Thẻ ${so3(t.so)} vắng mặt?</h2><p>${thoat([t.ten, tenGiai(t.giaiId)].filter(Boolean).join(', '))}. Nếu chặng vừa xong và chưa gọi thêm số nào thì suất này trao ngay cho thẻ khác cùng đủ, hoặc cho người đủ kế tiếp. Chặng đã qua lâu thì suất chuyển sang quay đại trà.</p>`, [['', 'Giữ nguyên', 'phu'], ['ok', 'Báo vắng mặt', 'chinh']])) !== 'ok') return;
    const mo_ = K.baoVang(x.tt, t), k = mo_ ? K.chot(x.tt) : null; await x.luuNgay();
    if (k) { H.close(); if (x.bay) x.vaoChoi(); await congBo(k); return; }
    veDs(); x.bao(mo_ ? `Suất này dành cho người ${K.CHANG[t.chang].du} kế tiếp.` : t.chang && K.changDang(x.tt) === t.chang ? 'Suất này trao cho người đủ kế tiếp.' : 'Suất này chuyển sang quay đại trà.');
  });
  $('ds-in').onclick = () => x.inRa($('ds-in'), { loai: 'phatqua', tt: x.tt });
  $('ds-pdf').onclick = () => x.luuPdf($('ds-pdf'), { loai: 'phatqua', tt: x.tt }, `Danh sách phát quà ${x.tenBo()}`);
  $('ds-excel').onclick = async () => {
    const ng = new Map(x.tt.nguoi.map((q) => [q[0], q])), hang = [...bg().trao].sort((p, q) => p.so - q.so).map((t) => [so3(t.so), ng.get(t.so)?.[1] || t.ten, ng.get(t.so)?.[2] || '', tenGiai(t.giaiId), K.nhanChang(t.chang), t.chang ? t.luot : '', t.chang ? '' : t.dot, new Date(t.luc).toLocaleString('vi-VN'), t.vang ? 'Vắng mặt' : '']);
    const r = await window.may.luuExcel([['Số thẻ', 'Họ tên', 'Bộ phận', 'Phần quà', 'Trúng ở', 'Số thứ', 'Đợt đại trà', 'Lúc', 'Ghi chú'], ...hang], `Danh sách trúng ${x.tenBo()}`).catch(() => 'loi');
    if (r === 'loi') x.bao('Không lưu được tệp. Nếu tệp cũ đang mở trong Excel thì đóng lại rồi lưu lần nữa.'); else if (r) x.bao(`Đã lưu ${r}`, 'Mở bằng Excel', () => window.may.moPdf());
  };
  return { uoc, daTrao, veDem, congBo, moDaiTra, moDs, tra, tiep, dong() { O.hidden = true; $('san').classList.remove('da-trung'); dangChay = false; }, get mo() { return !O.hidden; } };
}
