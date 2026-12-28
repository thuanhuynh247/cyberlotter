// Vẽ thẻ Bingo bằng SVG, dùng chung cho xem trước, bản in và màn kiểm thẻ. Rộng 100 đơn vị, cao theo khổ giấy.
import { CO, theSo } from './bingo.js';
import { thoat, doChu } from './ticket.js';
import { hienSo } from './core.js';

const f = (n) => +n.toFixed(2);
const DO = '#D3141C', CHAM = '#0F2360';
export const MAU_COT = { 5: ['#1766D6', '#D81F33', '#7A35B8', '#11914A', '#F08A00'], 3: ['#1766D6', '#D81F33', '#11914A'] };

// hoa năm cánh: anh đào có khía ở đầu cánh, mai thì tròn
function hoa(cx, cy, r, mau, nhi, xoay = 0, khia = true, vien = '') {
  const c = khia ? 'M0 0C-46 -30 -44 -84 -13 -100L0 -84L13 -100C44 -84 46 -30 0 0Z' : 'M0 0C-54 -26 -52 -100 0 -100C52 -100 54 -26 0 0Z';
  const canh = [0, 72, 144, 216, 288].map((a) => `<path d="${c}" transform="rotate(${a})" fill="${mau}"${vien ? ` stroke="${vien}" stroke-width="4"` : ''}/>`).join('');
  const nhuy = Array.from({ length: 10 }, (_, i) => { const a = (i * 36 * Math.PI) / 180, l = i % 2 ? 30 : 40; return `<path d="M0 0L${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}" stroke="${nhi}" stroke-width="3.4"/><circle cx="${f(Math.cos(a) * l)}" cy="${f(Math.sin(a) * l)}" r="4.6" fill="${nhi}"/>`; }).join('');
  return `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${xoay}) scale(${f(r / 100 * 100) / 100})">${canh}${nhuy}</g>`;
}
// sóng seigaiha: các cung lồng nhau xếp vảy
function song(x0, y0, x1, y1, r, net, nen, day = 0.45) {
  let s = ''; let h = 0;
  for (let y = y0; y < y1 + r; y += r / 2, h++) for (let x = x0 - (h % 2 ? r : 0); x < x1 + r; x += 2 * r) s += [1, 0.72, 0.44, 0.17].map((k) => `<circle cx="${f(x)}" cy="${f(y + r)}" r="${f(r * k)}" fill="${nen}" stroke="${net}" stroke-width="${day}"/>`).join('');
  return s;
}

/**
 * Mỗi kiểu thẻ: ten, dau(H, hd) nền và hình ở phần đầu, màu chữ, cách kẻ lưới, ô FREE.
 * so: vị trí và màu của số thẻ (cx, cy tính theo chiều cao phần đầu).
 */
export const KIEU = {
  mattroi: {
    ten: 'Mặt trời đỏ', nen: '#fff', tieuDe: ['Lexend', 700], mucTieuDe: CHAM, mucPhu: CHAM, phai: 37, so: { x: 83.5, y: .40, mau: '#fff', co: 1 },
    dau: (H, hd) => `<circle cx="84" cy="${f(hd * .33)}" r="${f(hd * .63)}" fill="${DO}"/>`,
    chu: () => CHAM, nenChu: null, muc: CHAM, ke: CHAM, dayKe: .5, vien: CHAM,
    giua: (x, y, w, h) => `<circle cx="${f(x + w / 2)}" cy="${f(y + h / 2)}" r="${f(Math.min(w, h) * .45)}" fill="${DO}"/>`, mucGiua: '#fff', phong: ['Lexend', 700], dau2: DO,
  },
  songcham: {
    ten: 'Sóng chàm', nen: '#fff', tieuDe: ['Lexend', 700], mucTieuDe: '#fff', mucPhu: '#CFDCFF', phai: 37, so: { x: 84, y: .45, mau: CHAM, co: 1, nen: '#fff' },
    dau: (H, hd, i) => `<rect width="100" height="${f(hd + .5)}" fill="${CHAM}"/><clipPath id="${i}s"><path d="M68 0H100V${f(hd)}H60Z"/></clipPath><g clip-path="url(#${i}s)">${song(58, 0, 100, hd, 8.4, '#6F8FE8', CHAM)}</g><rect y="${f(hd - .7)}" width="100" height="1.3" fill="#E9B44C"/>`,
    chu: () => CHAM, nenChu: null, muc: CHAM, ke: '#8EA2D8', dayKe: .4, vien: CHAM, caro: '#E9EFFC',
    giua: (x, y, w, h, i) => `<clipPath id="${i}g"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/></clipPath><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${CHAM}"/><g clip-path="url(#${i}g)" opacity=".75">${song(x, y - 2, x + w, y + h, w / 4, '#5C7BD6', CHAM, .35)}</g>`, mucGiua: '#fff', phong: ['Lexend', 700], dau2: '#E9B44C',
  },
  anhdao: {
    ten: 'Anh đào', nen: '#fff', tieuDe: ['Baloo 2', 800], mucTieuDe: '#8A1246', mucPhu: '#8A1246', phai: 35, so: { x: 83, y: .44, mau: '#8A1246', co: .92, nen: '#fff' },
    dau: (H, hd) => `<rect width="100" height="${f(H)}" fill="#FFE3EC"/>${hoa(97, hd * .16, hd * .36, '#FF9DBD', '#B0124A', 12)}${hoa(66.5, hd * .1, hd * .2, '#FFB8CF', '#B0124A', -20)}${hoa(98, hd * .92, hd * .24, '#FFB8CF', '#B0124A', 40)}${hoa(3, H - 4, 9, '#FF9DBD', '#B0124A', 15)}${hoa(97, H - 2, 8, '#FFB8CF', '#B0124A', 50)}`,
    chu: () => '#C2185B', nenChu: null, muc: '#5E0F33', ke: '', oTron: '#fff', vien: '#F27BA3',
    giua: (x, y, w, h) => hoa(x + w / 2, y + h / 2 + .5, Math.min(w, h) * .56, '#FF9DBD', '#FFE3EC', 0), mucGiua: '#8A1246', phong: ['Baloo 2', 800], dau2: '#C2185B',
  },
  vuixuan: {
    ten: 'Vui xuân', nen: '#FFFBEF', tieuDe: ['Yeseva One', 400], mucTieuDe: '#FFE9A8', mucPhu: '#FFE9C8', phai: 33, so: { x: 84, y: .45, mau: '#B3101A', co: 1, nen: '#FFF3CF' },
    dau: (H, hd) => `<rect width="100" height="${f(hd + .5)}" fill="#C3150F"/>${hoa(98, hd * .1, hd * .34, '#FFC81E', '#B3240C', 14, false)}${hoa(66, hd * .06, hd * .2, '#FFD84F', '#B3240C', -16, false)}${hoa(99, hd * .88, hd * .22, '#FFD84F', '#B3240C', 40, false)}<rect y="${f(hd - .7)}" width="100" height="1.3" fill="#F2BE55"/>`,
    chu: () => '#C3150F', nenChu: null, muc: '#8A0A0A', ke: '#D9A441', dayKe: .45, vien: '#C3150F', caro: '#FFF1CC',
    giua: (x, y, w, h) => hoa(x + w / 2, y + h / 2, Math.min(w, h) * .54, '#FFC81E', '#FFF3CF', 0, false), mucGiua: '#8A0A0A', phong: ['Lexend', 700], dau2: '#C3150F',
  },
  itmuc: {
    ten: 'Ít mực', nen: '#fff', tieuDe: ['Lexend', 700], mucTieuDe: '#000', mucPhu: '#000', phai: 28, so: { x: 85, y: .46, mau: '#000', co: 1 },
    dau: () => '', chu: () => '#000', nenChu: null, muc: '#000', ke: '#000', dayKe: .35, vien: '#000', giua: () => '', mucGiua: '#000', phong: ['Lexend', 700], dau2: '#000',
  },
};

const catChu = (chu, co, phong, rong, maxDong, do_) => { // ngắt dòng, thu cỡ chữ cho tới khi vừa
  const tu = chu.split(/\s+/).filter(Boolean);
  for (let c = co; ; c *= .94) {
    const dong = []; let d = '', vua = true;
    for (const t of tu) { const thu = d ? `${d} ${t}` : t; if (do_(thu, phong, c) <= rong) d = thu; else { if (!d) vua = false; else dong.push(d); d = t; } }
    if (d) dong.push(d); if (dong.some((x) => do_(x, phong, c) > rong)) vua = false;
    if ((vua && dong.length <= maxDong) || c < co * .34) return { dong, co: c };
  }
};
const chuLuat = (b, cao) => (b.luat === 'chang' ? (cao ? 'Một thẻ chơi ba chặng: đủ một hàng, đủ hai hàng, kín thẻ. Máy tự tìm thẻ trúng, giữ thẻ để nhận quà.' : 'Đủ một hàng, hai hàng, kín thẻ đều có quà. Giữ thẻ để nhận.') : b.luat === 'kin' ? 'Khoanh kín cả thẻ là Bingo, giơ tay và hô to.' : `Đủ ${b.luat === 2 ? 'hai hàng' : 'một hàng'} ngang, dọc hoặc chéo là Bingo, giơ tay và hô to.`);

// tiêu đề: một dòng nếu đủ to, không thì nội dung một dòng, dòng phụ một dòng
function haiDong(ve, co, phong, rong, vung, do_) {
  const p = [ve.noiDung, ve.dongPhu].map((x) => x.trim()).filter(Boolean), td = p.join(' ') || 'Bingo', mot = catChu(td, co, phong, rong, 1, do_), hai = catChu(td, co, phong, rong, 2, do_), ch = [mot, hai];
  if (p.length === 2) ch.push({ dong: p, co: Math.min(co, ...p.map((x) => (rong * co) / do_(x, phong, co))) + .001 });
  const lon = (q) => Math.min(q.co, vung / q.dong.length / 1.13); // cỡ chữ thật sau khi xét cả chiều cao
  return ch.reduce((a, b) => (lon(b) >= lon(a) * .985 && b.dong.length >= a.dong.length || lon(b) > lon(a) * 1.02 ? b : a));
}
let dem = 0;
/** Dựng khuôn thẻ (phần giống nhau) và hàm vẽ phần riêng của từng thẻ. */
export function dungThe(tt, tiLe, do_ = doChu) {
  const { ve, bingo: b } = tt, k = KIEU[b.mau] || KIEU.mattroi, { chu, giua } = CO[b.co], n = b.co, H = 100 / tiLe, id = `t${++dem}`;
  const cao = H > 120, hd = cao ? H * .222 : 18.5, lt = cao ? 11.5 : 8.2, ft = cao ? 14.5 : 10.4, lx = 5, gw = 90, y0 = hd + lt, gh = H - y0 - ft, cw = gw / n, ch = gh / n;
  const o = (i) => ({ x: lx + (i % n) * cw, y: y0 + Math.floor(i / n) * ch }), mucDoc = (y, co) => f(y + co * .355); // hạ chân chữ để chữ số nằm giữa ô
  let s = `<rect width="100" height="${f(H)}" fill="${k.nen}"/>${k.dau(H, hd, id)}`;
  // tiêu đề, đơn vị, logo
  const phai = 100 - k.phai, dv = ve.donVi.trim(), lg = ve.logo ? hd * .34 : 0, coDv = cao ? 3.7 : 3.1, xDv = lx + (lg ? lg * 1.15 : 0);
  const dau = dv || lg;
  if (lg) s += `<image href="${ve.logo}" x="${lx}" y="${f(hd * .1)}" width="${f(lg)}" height="${f(lg)}" preserveAspectRatio="xMidYMid meet"/>`;
  if (dv) { const q = catChu(dv, coDv, ['Lexend', 500], phai - xDv, 2, do_); q.dong.forEach((d, i) => { s += `<text x="${f(xDv)}" y="${f(hd * (lg ? .27 : .2) + (i - (q.dong.length - 1) * (lg ? .5 : 0)) * q.co * 1.22 + q.co * .35)}" font-family="Lexend" font-weight="500" font-size="${f(q.co)}" fill="${k.mucPhu}">${thoat(d)}</text>`; }); }
  const vung = hd * (dau ? .52 : .78), q = haiDong(ve, Math.min(vung / 1.12, cao ? 11 : 7.6), k.tieuDe, phai - lx, vung, do_);
  let co = q.co; if (q.dong.length * co * 1.13 > vung) co = vung / q.dong.length / 1.13;
  const cy = hd * (dau ? .69 : .52); q.dong.forEach((d, i) => { s += `<text x="${lx}" y="${f(cy + (i - (q.dong.length - 1) / 2) * co * 1.13 + co * .35)}" font-family="'${k.tieuDe[0]}'" font-weight="${k.tieuDe[1]}" font-size="${f(co)}" fill="${k.mucTieuDe}">${thoat(d)}</text>`; });
  // chữ đầu cột và lưới
  const coChu = lt * .92; [...chu].forEach((c, i) => { s += `<text x="${f(lx + (i + .5) * cw)}" y="${f(mucDoc(hd + lt * .54, coChu))}" text-anchor="middle" font-family="'${k.phong[0]}'" font-weight="${k.phong[1]}" font-size="${f(coChu)}" fill="${k.chu(i)}">${c}</text>`; });
  for (let i = 0; i < n * n; i++) {
    const { x, y } = o(i);
    if (k.oTron) { if (i !== giua) s += `<rect x="${f(x + .55)}" y="${f(y + .55)}" width="${f(cw - 1.1)}" height="${f(ch - 1.1)}" rx="2.6" fill="${k.oTron}" stroke="${k.vien}" stroke-width=".35"/>`; } else if (k.caro && i % 2 && i !== giua) s += `<rect x="${f(x)}" y="${f(y)}" width="${f(cw)}" height="${f(ch)}" fill="${k.caro}"/>`;
  }
  if (k.ke) { let d = ''; for (let i = 1; i < n; i++) d += `M${f(lx + i * cw)} ${f(y0)}v${f(gh)}M${lx} ${f(y0 + i * ch)}h${gw}`; s += `<path d="${d}" stroke="${k.ke}" stroke-width="${k.dayKe}" fill="none"/><rect x="${lx}" y="${f(y0)}" width="${gw}" height="${f(gh)}" fill="none" stroke="${k.vien}" stroke-width="1"/>`; }
  const g = o(giua), coFree = Math.min(ch * .27, cw * .235) * (b.mau === 'itmuc' ? 1.3 : 1);
  s += `${k.giua(g.x, g.y, cw, ch, id)}<text x="${f(g.x + cw / 2)}" y="${f(mucDoc(g.y + ch / 2, coFree))}" text-anchor="middle" font-family="Lexend" font-weight="700" font-size="${f(coFree)}" fill="${k.mucGiua}">FREE</text>`;
  // chân thẻ: chỗ ghi tên, cách chơi
  const yc = H - ft, coCh = cao ? 2.75 : 2.6, giuaChan = b.mau === 'anhdao', chan = `${chuLuat(b, cao)}${ve.ghiChu.trim() ? ` ${ve.ghiChu.trim()}` : ''}`, l1 = catChu(chan, coCh, ['Lexend', 400], gw - (giuaChan ? 14 : 0), 1, do_), l = l1.co > coCh * .84 || !cao ? l1 : catChu(chan, coCh * .92, ['Lexend', 400], gw - (giuaChan ? 14 : 0), 2, do_);
  l.dong.forEach((d, i) => { s += `<text x="${giuaChan ? 50 : lx}" ${giuaChan ? 'text-anchor="middle" ' : ''}y="${f(yc + ft - (cao ? 2.5 : 1.9) - (l.dong.length - 1 - i) * l.co * 1.28)}" font-family="Lexend" font-size="${f(l.co)}" fill="${k.muc}">${thoat(d)}</text>`; });
  s += `<rect x=".35" y=".35" width="99.3" height="${f(H - .7)}" fill="none" stroke="${k.vien}" stroke-width=".7"/>`;
  const yTen = yc + (cao ? (l.dong.length > 1 ? 4.6 : 5.2) : 4.1), xs = k.so.x, ys = hd * k.so.y, nhieuVan = b.soVan > 1;

  // phần riêng: số thẻ, các con số, tên người giữ thẻ. dv: { daRa:Set, xong:[đường], cho:[số] } để tô khi kiểm thẻ
  const the = (so, nguoi = null, xem = null, van = b.van) => {
    const sth = so === null ? 'MẪU' : hienSo(ve, so), r = so === null ? theSo(b, 0, van) : theSo(b, so, van), coS = Math.min(hd * .30, 26 / sth.length * 1.45) * k.so.co;
    let h = '';
    if (k.so.nen) { const rb = Math.min(hd * .33, 13.4); h += `<circle cx="${xs}" cy="${f(ys)}" r="${f(rb)}" fill="${k.so.nen}"/>`; }
    h += `<text x="${xs}" y="${f(ys - coS * .52)}" text-anchor="middle" font-family="Lexend" font-weight="500" font-size="${f(Math.min(2.9, hd * .1))}" fill="${k.so.mau}">${nhieuVan && !cao ? `Ván ${van}` : 'Thẻ số'}</text>${nhieuVan && cao ? `<text x="${xs}" y="${f(ys + coS * .5 + 3.3)}" text-anchor="middle" font-family="Lexend" font-weight="500" font-size="2.7" fill="${k.so.mau}">Ván ${van}</text>` : ''}<text x="${xs}" y="${f(ys + coS * .5)}" text-anchor="middle" font-family="Lexend" font-weight="700" font-size="${f(Math.min(coS, k.so.nen ? 20 / sth.length * (sth.length > 3 ? 1.42 : 1.6) : 99))}" fill="${k.so.mau}">${thoat(sth)}</text>`;
    const trongXong = new Set((xem?.xong || []).flat()), cs = Math.min(ch * .66, cw * .60);
    r.forEach((x, i) => {
      const p = o(i), mx = p.x + cw / 2, my = p.y + ch / 2, da = x === 0 || xem?.daRa.has(x);
      if (xem && trongXong.has(i)) h += `<rect x="${f(p.x + .5)}" y="${f(p.y + .5)}" width="${f(cw - 1)}" height="${f(ch - 1)}" rx="1.4" fill="#FFD23C"/>`;
      if (xem && x && da) h += `<circle cx="${f(mx)}" cy="${f(my)}" r="${f(Math.min(cw, ch) * .44)}" fill="${trongXong.has(i) ? '#D3141C' : '#0F2360'}"/>`;
      if (xem?.cho?.includes(x) && x) h += `<rect x="${f(p.x + 1)}" y="${f(p.y + 1)}" width="${f(cw - 2)}" height="${f(ch - 2)}" rx="1.4" fill="none" stroke="#D3141C" stroke-width="1.1" stroke-dasharray="2.4 1.5"/>`;
      if (x) h += `<text x="${f(mx)}" y="${f(mucDoc(my, cs * (xem && da ? .82 : 1)))}" text-anchor="middle" font-family="'${k.phong[0]}'" font-weight="${k.phong[1]}" font-size="${f(cs * (xem && da ? .82 : 1))}" fill="${xem && da ? '#fff' : k.muc}">${x}</text>`;
      else if (xem && trongXong.has(i)) h += `<circle cx="${f(mx)}" cy="${f(my)}" r="${f(Math.min(cw, ch) * .44)}" fill="#D3141C"/><text x="${f(mx)}" y="${f(mucDoc(my, coFree))}" text-anchor="middle" font-family="Lexend" font-weight="700" font-size="${f(coFree)}" fill="#fff">FREE</text>`;
    });
    const xt = giuaChan ? 13 : lx, coT = cao ? 3.7 : 3.2;
    if (nguoi) { const t = catChu([nguoi.ten, nguoi.bp].filter(Boolean).join(', '), coT, ['Lexend', 600], gw - (giuaChan ? 16 : 0), 1, do_); h += `<text x="${xt}" y="${f(yTen)}" font-family="Lexend" font-weight="600" font-size="${f(t.co)}" fill="${k.muc}">${thoat(t.dong[0] || '')}</text>`; } else if (!xem) h += `<text x="${xt}" y="${f(yTen)}" font-family="Lexend" font-weight="500" font-size="${f(coT * .86)}" fill="${k.muc}">Họ tên</text><path d="M${f(xt + 12.5)} ${f(yTen + .3)}H${giuaChan ? 87 : 95}" stroke="${k.muc}" stroke-width=".3" stroke-dasharray=".1 1.1" stroke-linecap="round"/>`;
    return h;
  };
  return { cao: H, khuon: s, the };
}
export function theSvg(tt, tiLe, so, nguoi = null, xem = null, van = undefined) {
  const { cao, khuon, the } = dungThe(tt, tiLe);
  return `<svg viewBox="0 0 100 ${f(cao)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Thẻ số ${so === null ? 'mẫu' : hienSo(tt.ve, so)}">${khuon}${the(so, nguoi, xem, van)}</svg>`;
}
// Dải hình cho thẻ chương trình ở trang đầu và ô chọn dịp: tên chương trình, năm quả bóng, một góc thẻ
export function biaBingo(tt, tiLe) {
  const { ve, bingo: b } = tt, k = KIEU[b.mau] || KIEU.mattroi, W = 100 * tiLe, id = `b${++dem}`, m = 0.94, wThe = 62;
  const { khuon, the } = dungThe(tt, .7), toi = ['songcham', 'vuixuan'].includes(b.mau), nen = { songcham: CHAM, vuixuan: '#C3150F', anhdao: '#FFE3EC' }[b.mau] || '#fff', muc = toi ? '#fff' : k.mucTieuDe;
  const q = haiDong(ve, 22, k.tieuDe, W - (b.mau === 'mattroi' ? 134 : 118), 44, doChu), co = Math.min(q.co, 40 / q.dong.length / 1.1), chu = [...CO[b.co].chu];
  return `<svg viewBox="0 0 ${f(W)} 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><clipPath id="${id}"><rect width="${f(W)}" height="100"/></clipPath><g clip-path="url(#${id})"><rect width="${f(W)}" height="100" fill="${nen}"/>${b.mau === 'mattroi' ? `<circle cx="${f(W - 52)}" cy="46" r="60" fill="${DO}"/>` : b.mau === 'songcham' ? song(W - 150, 34, W, 100, 15, '#4C6CC8', CHAM, .8) : ''}
    <g transform="translate(${f(W - wThe - 22)} 10) rotate(7 30 40) scale(${wThe / 100})">${khuon}${the(ve.tuSo)}</g>
    ${ve.donVi.trim() ? `<text x="14" y="20" font-family="Lexend" font-weight="500" font-size="${f(Math.min(9, 9 * (W - wThe - 44) / Math.max(1, doChu(ve.donVi.trim(), ['Lexend', 500], 9))))}" fill="${muc}">${thoat(ve.donVi.trim())}</text>` : ''}
    ${q.dong.map((d, i) => `<text x="14" y="${f(45 + (i - (q.dong.length - 1) / 2) * co * 1.1 + co * .35)}" font-family="'${k.tieuDe[0]}'" font-weight="${k.tieuDe[1]}" font-size="${f(co)}" fill="${muc}">${thoat(d)}</text>`).join('')}
    ${chu.map((c, i) => `<g transform="translate(${f(25 + i * 23.5 * m)} 81)"><circle r="10.8" fill="${b.mau === 'itmuc' ? '#000' : MAU_COT[b.co][i]}"/><circle r="7.6" fill="#fff"/><text y="4.1" text-anchor="middle" font-family="Lexend" font-weight="700" font-size="11.4" fill="#17120f">${c}</text></g>`).join('')}</g></svg>`;
}
