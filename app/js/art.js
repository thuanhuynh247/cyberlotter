// Hình trang trí vẽ bằng đường nét, không dùng ảnh: in cỡ nào cũng nét.
// Mỗi hàm trả về một chuỗi SVG trong hệ toạ độ của tấm vé (chiều cao vé = 100).

const f = (n) => +n.toFixed(2);
const rad = (d) => (d * Math.PI) / 180;

// Ngẫu nhiên có hạt giống để hình luôn giống nhau giữa màn hình và bản in
function hat(s) {
  return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const CANH = {
  // cánh mai: tròn, hơi gợn ở đầu; cánh đào: thuôn, có khía
  mai: 'M0 0C-.34 -.14 -.62 -.5 -.5 -.8C-.42 -1 -.2 -1.05 -.04 -.97C.02 -1.02 .24 -1.06 .43 -.86C.62 -.62 .36 -.16 0 0Z',
  dao: 'M0 0C-.3 -.2 -.52 -.55 -.42 -.84C-.36 -1 -.16 -1.08 0 -.9C.16 -1.08 .36 -1 .42 -.84C.52 -.55 .3 -.2 0 0Z',
};

export function hoa(x, y, r, xoay, k, rnd = hat(1)) {
  let s = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(xoay)}) scale(${f(r)})" stroke="${k.net}" stroke-width="${f((k.day || 0.5) / r * 100) / 100}" stroke-linejoin="round" stroke-linecap="round">`;
  for (let i = 0; i < 5; i++) {
    const g = 72 * i + (rnd() - 0.5) * 8, z = 0.94 + rnd() * 0.12;
    s += `<g transform="rotate(${f(g)}) scale(${f(z)})"><path d="${CANH[k.loai]}" fill="${k.canh}"/>`;
    if (k.gan) s += `<path d="M0 -.34L0 -.6M-.12 -.38L-.17 -.58M.12 -.38L.17 -.58" fill="none" stroke="${k.gan}" stroke-width="${f((k.day || 0.5) * 0.7 / r * 100) / 100}"/>`;
    s += '</g>';
  }
  const n = k.loai === 'mai' ? 11 : 9;
  let nhi = '', dau = '';
  for (let i = 0; i < n; i++) {
    const a = rad((360 / n) * i + 12), d = 0.3 + (i % 2) * 0.11;
    nhi += `M0 0L${f(Math.cos(a) * d)} ${f(Math.sin(a) * d)}`;
    dau += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r=".045"/>`;
  }
  s += `<path d="${nhi}" fill="none" stroke="${k.nhi}"/><g fill="${k.nhi}" stroke="none">${dau}<circle r=".1"/></g></g>`;
  return s;
}

export function nu(x, y, r, xoay, k) {
  const w = f((k.day || 0.5) / r * 100) / 100;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(xoay)}) scale(${f(r)})" stroke="${k.net}" stroke-width="${w}" stroke-linejoin="round">`
    + `<path d="M0 0C-.62 -.3 -.6 -1.02 0 -1.3C.6 -1.02 .62 -.3 0 0Z" fill="${k.canh}"/><path d="M0 -1.3C-.2 -.9 -.16 -.5 0 -.2" fill="none"/>`
    + `<path d="M-.34 -.2C-.3 -.5 -.14 -.5 0 -.24C.14 -.5 .3 -.5 .34 -.2L0 .12Z" fill="${k.dai || k.canh}"/></g>`;
}

// Cành: đa giác thuôn dần, mấu gồ ghề
export function canh(diem, w0, w1, k, seed) {
  const rnd = hat(seed), P = [];
  const n = diem.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = diem[Math.max(0, i - 1)], p1 = diem[i], p2 = diem[i + 1], p3 = diem[Math.min(n - 1, i + 2)];
    for (let j = 0; j < 7; j++) {
      const t = j / 7, t2 = t * t, t3 = t2 * t;
      P.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t3)));
    }
  }
  P.push(diem[n - 1]);
  const L = [], R = [];
  P.forEach((p, i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const t = i / (P.length - 1), w = (w0 + (w1 - w0) * t) * (0.86 + rnd() * 0.34) / 2;
    L.push(`${f(p[0] - (dy / d) * w)} ${f(p[1] + (dx / d) * w)}`);
    R.push(`${f(p[0] + (dy / d) * w)} ${f(p[1] - (dx / d) * w)}`);
  });
  return `<path d="M${L.join('L')}L${R.reverse().join('L')}Z" fill="${k.go}" stroke="${k.net}" stroke-width="${f((k.day || 0.5) * 0.8)}" stroke-linejoin="round"/>`;
}

// Cành hoa buông từ góc trên bên phải vé. rong = chiều ngang vé.
export function canhHoa(rong, k, co = 1) {
  const X = (x) => rong - x * co, Y = (y) => y * co, rnd = hat(7);
  const nhanh = (pts, a, b, s) => canh(pts.map(([x, y]) => [X(x), Y(y)]), a * co, b * co, k, s);
  let s = '';
  s += nhanh([[30, 36], [38, 47], [37, 60], [43, 70]], 1.9, 0.8, 3);
  s += nhanh([[47, 27], [60, 20], [70, 22], [80, 15]], 1.7, 0.7, 4);
  s += nhanh([[14, 22], [17, 38], [12, 52], [14, 62]], 1.8, 0.8, 5);
  s += nhanh([[-3, 13], [14, 21], [30, 34], [47, 28], [62, 38], [74, 40]], 4.4, 1, 6);
  const N = (x, y, r, g) => { s += nu(X(x), Y(y), r * co, g, k); };
  const H = (x, y, r, g) => { s += hoa(X(x), Y(y), r * co, g, k, rnd); };
  N(80, 15, 3.4, -50); N(68, 19, 2.9, 14); N(75, 41, 3.3, -105); N(43, 71, 3.4, 196); N(36, 58, 2.8, 120); N(14, 63, 3.2, 176);
  H(56, 33, 9.2, 10); H(33, 41, 11.4, 34); H(15, 24, 10.2, -8); H(13, 47, 7.6, 22);
  return s;
}

// Đèn ông sao
export function denSao(cx, cy, r, m) {
  const v = [];
  for (let i = 0; i < 10; i++) { const a = rad(-90 + 36 * i), d = i % 2 ? r * 0.4 : r; v.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); }
  let s = '';
  for (let i = 0; i < 16; i++) { // tua giấy quanh vành
    const a = rad(22.5 * i + 11), a1 = rad(22.5 * i + 5), a2 = rad(22.5 * i + 17);
    s += `<path d="M${f(cx + Math.cos(a1) * r * 1.06)} ${f(cy + Math.sin(a1) * r * 1.06)}L${f(cx + Math.cos(a) * r * 1.24)} ${f(cy + Math.sin(a) * r * 1.24)}L${f(cx + Math.cos(a2) * r * 1.06)} ${f(cy + Math.sin(a2) * r * 1.06)}Z" fill="${i % 2 ? m.xanh : m.vang}"/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="${f(r * 1.05)}" fill="${m.nen}" stroke="${m.net}" stroke-width="1.3"/>`;
  for (let i = 0; i < 10; i++) {
    const a = v[i], b = v[(i + 1) % 10];
    s += `<path d="M${f(cx)} ${f(cy)}L${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}Z" fill="${i % 2 ? m.do : m.doNhat}"/>`;
  }
  s += `<path d="M${v.map((p) => p.map(f).join(' ')).join('L')}Z" fill="none" stroke="${m.vang}" stroke-width="1.1" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="${f(r * 0.13)}" fill="${m.vang}"/>`;
  return s;
}

// Mặt trời mọc, tia nắng xoè từ góc dưới bên phải
export function nang(rong, m) {
  const cx = rong - 30, cy = 104, R = 150;
  let s = '';
  for (let i = 0; i < 12; i++) {
    const a = rad(180 + 15 * i + 1.5), b = rad(180 + 15 * i + 9.5);
    const R2 = i % 2 ? 62 : 74;
    s += `<path d="M${f(cx + Math.cos(a) * 36)} ${f(cy + Math.sin(a) * 36)}L${f(cx + Math.cos(a) * R2)} ${f(cy + Math.sin(a) * R2)}L${f(cx + Math.cos(b) * R2)} ${f(cy + Math.sin(b) * R2)}L${f(cx + Math.cos(b) * 36)} ${f(cy + Math.sin(b) * 36)}Z" fill="${i % 2 ? m.tia2 : m.tia}"/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="31" fill="${m.mat}"/>`;
  // mầm cây hai lá mọc trước mặt trời
  s += `<path d="M${cx} 101C${cx - 1} 92 ${cx + 1} 86 ${cx} 79" fill="none" stroke="${m.la}" stroke-width="2.4" stroke-linecap="round"/>`
    + `<path d="M${cx} 82C${cx - 4} 70 ${cx - 17} 68 ${cx - 23} 71C${cx - 20} 81 ${cx - 9} 86 ${cx} 82Z" fill="${m.la}"/>`
    + `<path d="M${cx} 80C${cx + 2} 67 ${cx + 13} 62 ${cx + 20} 63C${cx + 20} 74 ${cx + 11} 82 ${cx} 80Z" fill="${m.la}"/>`;
  return s;
}

// ---------- mẫu trường học và lễ hội ----------
const ngoi = (cx, cy, r, mau, xoay = 0, trong = 0.45) => { const p = []; for (let i = 0; i < 10; i++) { const a = rad(-90 + 36 * i + xoay), d = i % 2 ? r * trong : r; p.push(`${f(cx + Math.cos(a) * d)} ${f(cy + Math.sin(a) * d)}`); } return `<path d="M${p.join('L')}Z" fill="${mau}" stroke-linejoin="round"/>`; };

// Giấy ô ly: ô nhỏ 4, năm ô thành một ô lớn, lề đỏ bên trái
export function oLy(w) {
  let nho = '', lon = '';
  for (let i = 0; i * 4 <= w; i++) { const d = `M${f(i * 4)} 0V100`; if (i % 5) nho += d; else lon += d; }
  for (let i = 0; i <= 25; i++) { const d = `M0 ${i * 4}H${w}`; if (i % 5) nho += d; else lon += d; }
  return `<rect width="${w}" height="100" fill="#fff"/><path d="${nho}" stroke="#D9D0F3" stroke-width=".22"/><path d="${lon}" stroke="#A998E2" stroke-width=".42"/>`;
}
export function butChi(rong) {
  const x = rong - 48;
  let s = `<g transform="translate(${x} 47) rotate(-38)">`
    + '<rect x="-30" y="-6.5" width="52" height="13" fill="#FFC21A"/><rect x="-30" y="-6.500" width="52" height="4.300" fill="#FFDB6B"/><rect x="-30" y="2.200" width="52" height="4.300" fill="#E89B0C"/>'
    + '<path d="M22 -6.500L37 -1.600V1.600L22 6.500Z" fill="#F2D2A2"/><path d="M32.800 -3L39.500 0L32.800 3Z" fill="#2B2A8C"/>'
    + '<rect x="-36" y="-6.500" width="6" height="13" fill="#C9CED8"/><path d="M-34.500 -6.500V6.500M-32 -6.500V6.500" stroke="#8D95A5" stroke-width=".7"/><path d="M-36 -6.500H-41Q-46 -6.500 -46 0T-41 6.500H-36Z" fill="#F2708A"/></g>';
  s += ngoi(x + 34, 22, 9, '#FF7A3C', 12) + ngoi(x - 34, 24, 5.5, '#2FB5A5', -8) + ngoi(x + 36, 62, 6, '#F2708A', 20) + ngoi(x - 38, 70, 4.2, '#FFC21A', 5);
  // nét mực ngòi bút vừa viết
  return s + `<path d="M${x + 25} 14C${x + 12} 6 ${x} 14 ${x - 8} 9" fill="none" stroke="#2B2A8C" stroke-width="1.300" stroke-linecap="round"/>`;
}

export function bangDen(w) {
  return `<rect width="${w}" height="100" fill="#A66B38"/><rect x="0" y="0" width="${w}" height="1.600" fill="#C98B52"/><rect x="0" y="98.400" width="${w}" height="1.600" fill="#7D4C22"/><rect x="4" y="4" width="${f(w - 8)}" height="92" fill="#1E5B45"/><rect x="4" y="4" width="${f(w - 8)}" height="92" fill="none" stroke="#123B2C" stroke-width=".9"/>`
    + `<path d="M${f(w * 0.12)} 88Q${f(w * 0.3)} 80 ${f(w * 0.5)} 89T${f(w * 0.86)} 84" fill="none" stroke="#fff" stroke-width="9" opacity=".05"/>`;
}
export function hinhPhan(rong) { // hình vẽ bằng phấn
  const x = rong - 52, net = (d, m = '#F7F5E8', w = 1.1) => `<path d="${d}" fill="none" stroke="${m}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let tia = ''; for (let i = 0; i < 9; i++) { const a = rad(i * 40); tia += `M${f(x + 27 + Math.cos(a) * 10)} ${f(23 + Math.sin(a) * 10)}L${f(x + 27 + Math.cos(a) * 14)} ${f(23 + Math.sin(a) * 14)}`; }
  return `<circle cx="${x + 27}" cy="23" r="7.200" fill="none" stroke="#FFE27A" stroke-width="1.200"/>${net(tia, '#FFE27A')}`
    + net(`M${x - 26} 71V46L${x - 9} 31L${x + 8} 46V71ZM${x - 31} 50.500L${x - 9} 31L${x + 13} 50.500`) + net(`M${x - 13} 71V58H${x - 4}V71`, '#FFB7A8') + net(`M${x - 22} 51H${x - 16}V57H${x - 22}ZM${x - 1} 51H${x + 5}V57H${x - 1}Z`, '#A8E4F5')
    + net(`M${x + 27} 71V56M${x + 27} 65Q${x + 20} 63 ${x + 19} 58Q${x + 26} 58 ${x + 27} 65M${x + 27} 67Q${x + 34} 65 ${x + 35} 60Q${x + 28} 60 ${x + 27} 67`, '#B6EFA8')
    + [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${f(x + 27 + Math.cos(rad(a - 90)) * 5)}" cy="${f(50 + Math.sin(rad(a - 90)) * 5)}" rx="3" ry="4" transform="rotate(${a} ${f(x + 27 + Math.cos(rad(a - 90)) * 5)} ${f(50 + Math.sin(rad(a - 90)) * 5)})" fill="none" stroke="#FFB7D2" stroke-width="1"/>`).join('')
    + `<circle cx="${x + 27}" cy="50" r="2" fill="#FFE27A"/>` + net(`M${x - 36} 71.500Q${x} 69.500 ${x + 41} 72`, '#F7F5E8', 1.3);
}

function hoaPhuong(x, y, r, xoay) {
  const c = 'M0 0C-.07 -.16 -.09 -.24 -.1 -.32C-.42 -.42 -.5 -.8 -.26 -.98C-.1 -1.08 .12 -1.06 .27 -.97C.5 -.8 .42 -.42 .1 -.32C.09 -.24 .07 -.16 0 0Z';
  let s = `<g transform="translate(${f(x)} ${f(y)}) rotate(${xoay}) scale(${r})">`;
  for (let i = 0; i < 5; i++) s += `<g transform="rotate(${72 * i})"><path d="${c}" fill="${i ? (i % 2 ? '#E8241C' : '#D3170F') : '#FFF1D6'}" stroke="#9C0E08" stroke-width=".035"/>${i ? '<path d="M0 -.38V-.8M-.1 -.44L-.17 -.74M.1 -.44L.17 -.74" stroke="#9C0E08" stroke-width=".03" fill="none"/>' : '<path d="M0 -.36V-.86M-.09 -.42L-.18 -.8M.09 -.42L.18 -.8" stroke="#E8241C" stroke-width=".07" fill="none" stroke-linecap="round"/>'}</g>`;
  for (let i = 0; i < 8; i++) { const a = rad(200 + i * 20); s += `<path d="M0 0Q${f(Math.cos(a) * 0.3)} ${f(Math.sin(a) * 0.42)} ${f(Math.cos(a) * 0.58)} ${f(Math.sin(a) * 0.62)}" fill="none" stroke="#FFB21A" stroke-width=".035"/><circle cx="${f(Math.cos(a) * 0.58)}" cy="${f(Math.sin(a) * 0.62)}" r=".05" fill="#7A2A08"/>`; }
  return `${s}</g>`;
}
function laPhuong(x, y, dai, goc) {
  let s = `<g transform="translate(${f(x)} ${f(y)}) rotate(${goc})"><path d="M0 0Q${f(dai * 0.5)} ${f(-dai * 0.09)} ${f(dai)} 0" fill="none" stroke="#3E7A2C" stroke-width=".8"/>`;
  for (let i = 2; i < 15; i++) { const t = i / 15, px = dai * t, py = -dai * 0.18 * t * (1 - t), l = dai * 0.17 * Math.sin(Math.PI * (0.16 + 0.8 * t)); for (const d of [-1, 1]) s += `<ellipse cx="${f(px + l * 0.28)}" cy="${f(py + d * l * 0.55)}" rx="${f(l * 0.62)}" ry="${f(dai * 0.018)}" transform="rotate(${d * 58} ${f(px + l * 0.28)} ${f(py + d * l * 0.55)})" fill="${i % 2 ? '#4E9A38' : '#69B44B'}"/>`; }
  return `${s}</g>`;
}
export function phuongVi(rong) {
  const X = (v) => rong - v;
  return laPhuong(X(4), 14, 74, 172) + laPhuong(X(2), 40, 66, 196) + laPhuong(X(30), 4, 52, 128) + laPhuong(X(10), 30, 56, 112)
    + `<path d="M${rong + 2} 6Q${X(22)} 14 ${X(38)} 32T${X(62)} 48" fill="none" stroke="#6B4423" stroke-width="2.400" stroke-linecap="round"/>`
    + hoaPhuong(X(60), 47, 13, -24) + hoaPhuong(X(38), 27, 15.5, 14) + hoaPhuong(X(14), 18, 14, 48) + hoaPhuong(X(30), 55, 12, 74) + hoaPhuong(X(10), 47, 10, -40)
    + [[72, 62], [48, 68], [22, 70]].map(([a, b]) => `<ellipse cx="${X(a)}" cy="${b}" rx="2" ry="3" fill="#C3150F" transform="rotate(${a} ${X(a)} ${b})"/>`).join('');
}

const MAU_CO = ['#E8371B', '#FFB21A', '#0F9BA0', '#F26B9A', '#2F74D0'];
export function dayCo(w) {
  let s = '';
  const n = Math.max(3, Math.round(w / 19)), b = w / n;
  for (let i = 0; i < n; i++) { const x = i * b, y = (t) => 3.5 + 5.5 * Math.sin(Math.PI * ((x + t * b) % (b * 5)) / (b * 5)); s += `<path d="M${f(x + b * 0.08)} ${f(y(0.08))}L${f(x + b * 0.92)} ${f(y(0.92))}L${f(x + b / 2)} ${f(y(0.5) + 13)}Z" fill="${MAU_CO[i % 5]}"/>`; }
  let d = 'M0 3.5'; for (let i = 1; i <= n * 4; i++) { const x = (i * b) / 4; d += `L${f(x)} ${f(3.5 + 5.5 * Math.sin(Math.PI * (x % (b * 5)) / (b * 5)))}`; }
  return `${s}<path d="${d}" fill="none" stroke="#5A3A22" stroke-width=".7"/>`;
}
export function leuXiec(rong) {
  const x = rong - 46, y = 78;
  let s = '';
  for (let i = 0; i < 8; i++) { const a = -32 + 8 * i, m = i % 2 ? '#fff' : '#E8371B'; s += `<path d="M${x} 27L${x + a} 47L${x + a + 8} 47Z" fill="${m}"/><path d="M${x + a} 50H${x + a + 8}V${y}H${x + a}Z" fill="${m}"/>`; }
  s += `<path d="M${x - 9} ${y}Q${x - 8} 60 ${x} 55Q${x + 8} 60 ${x + 9} ${y}Z" fill="#5A1A10"/>`;
  for (let i = 0; i < 8; i++) s += `<path d="M${x - 32 + 8 * i} 46.500H${x - 24 + 8 * i}V50A4 4 0 0 1 ${x - 32 + 8 * i} 50Z" fill="${i % 2 ? '#0F9BA0' : '#FFB21A'}"/>`;
  s += `<path d="M${x} 27V16" stroke="#5A3A22" stroke-width="1"/><path d="M${x} 16L${x + 11} 19.500L${x} 23Z" fill="#2F74D0"/>`;
  const bong = (cx, cy, r, m) => `<path d="M${cx} ${cy + r}Q${cx - 2} ${cy + r + 9} ${cx + 1} ${cy + r + 20}" fill="none" stroke="#5A3A22" stroke-width=".4"/><ellipse cx="${cx}" cy="${cy}" rx="${r * 0.86}" ry="${r}" fill="${m}"/><ellipse cx="${cx - r * 0.3}" cy="${cy - r * 0.36}" rx="${r * 0.18}" ry="${r * 0.28}" fill="#fff" opacity=".7"/>`;
  return s + bong(x - 43, 41, 7, '#F26B9A') + bong(x - 53, 49, 6, '#FFB21A') + bong(x + 39, 38, 6.500, '#0F9BA0');
}

export function theLoTo(rong) {
  const x0 = rong - 97, C = ['L', 'Ô', '', 'T', 'Ô', '', '', 'V', 'U', '', 'I', ''], M = ['#FFD84A', '#F26B9A', '#5CC8E8', '#8ED15A'];
  let s = `<rect x="${x0 - 3}" y="13" width="91" height="58" rx="2.500" fill="#1D3E8F"/>`;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) {
    const i = r * 6 + c, x = x0 + c * 14.3, y = 16 + r * 26.500, ch = C[i];
    s += `<rect x="${f(x)}" y="${y}" width="13.300" height="25.500" fill="${ch ? '#fff' : M[(c + r) % 4]}"/>`;
    s += ch ? `<text x="${f(x + 6.65)}" y="${y + 17.200}" font-family="Bungee" font-size="13" text-anchor="middle" fill="#1D3E8F">${ch}</text>` : ngoi(x + 6.65, y + 12.800, 4.600, '#fff', 0);
  }
  return s;
}

export function banhChung(rong) {
  const x = rong - 55, y = 43;
  let s = `<ellipse cx="${x + 2}" cy="75" rx="45" ry="4.500" fill="#1D3B12" opacity=".18"/><g transform="translate(${x} ${y})">`;
  s += '<path d="M-29 -20L2 -31L34 -21V17L3 31L-29 18Z" fill="#2F6B25"/><path d="M-29 -20L2 -31L34 -21L4 -9Z" fill="#5FA63F"/><path d="M-29 -20L4 -9L3 31L-29 18Z" fill="#3F8430"/><path d="M4 -9L34 -21V17L3 31Z" fill="#2F6B25"/>';
  s += '<path d="M-24 -18.200L-24 20M-13 -14.600V24.500M-7 -12.600V27M12 -12V27M27 -18V20.500" stroke="#2A5C20" stroke-width=".5" opacity=".7"/><path d="M-20 -23L13 -12.500M-10 -26.500L23 -16.500" stroke="#3F8430" stroke-width=".5"/>';
  s += '<path d="M-18.500 -16.500V22.300M-18.500 -16.500L12.500 -27.800M-7.500 -28L24 -17M24 -17V21.500M-29 -7.500L3.600 4.500L34 -8M-29 6L3.300 18.500L34 5M-18.500 -16.500M14.500 -13.200V26M-8 -13V26.300" fill="none" stroke="#F3DE9A" stroke-width="1.500" stroke-linejoin="round"/>';
  s += '<rect x="-13.500" y="-3" width="25" height="13" rx="1" fill="#C3150F" transform="skewY(20)"/><path d="M-1 0.200a3.300 3.300 0 1 0 .01 0Z" fill="#FFC814" transform="translate(0 2.400)"/></g>';
  const k = { loai: 'mai', canh: '#FFC814', net: '#8A4B00', nhi: '#B3240C', go: '#7A4A22', dai: '#6E8F2B', day: 0.4 };
  return s + hoa(x + 38, 62, 9, 10, k) + hoa(x - 38, 66, 7, 40, k) + hoa(x + 43, 25, 6, -10, k) + nu(x + 28, 73, 3.200, 70, k) + nu(x - 28, 76, 2.800, -70, k);
}

export function troiDieu(w) {
  return `<linearGradient id="g-troi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE6FF"/><stop offset="1" stop-color="#F6FCFF"/></linearGradient><rect width="${w}" height="100" fill="url(#g-troi)"/>`;
}
export function canhDieu(rong) {
  const may = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#fff"><circle r="7"/><circle cx="9" cy="-4" r="9"/><circle cx="20" cy="0" r="7.500"/><rect x="-6" y="0" width="32" height="7.200" rx="3.600"/></g>`;
  const x = rong - 50;
  let s = may(rong - 108, 20, 0.9) + may(rong - 34, 70, 1.05) + may(rong - 24, 14, 0.62);
  s += `<path d="M${x - 2} 62C${x - 12} 72 ${x + 4} 80 ${x - 8} 90C${x - 14} 95 ${x - 10} 99 ${x - 16} 104" fill="none" stroke="#D6452A" stroke-width=".9"/>`;
  for (const [a, b, m, g] of [[-6, 69, '#FFB21A', 30], [-1, 77, '#0F9BA0', -40], [-7, 86, '#F26B9A', 20]]) s += `<path d="M0 0L-5 -3V3ZM0 0L5 -3V3Z" transform="translate(${x + a} ${b}) rotate(${g})" fill="${m}"/>`;
  s += `<g transform="translate(${x} 37) rotate(14)"><path d="M0 -28L22 -4L0 26Z" fill="#E8371B"/><path d="M0 -28L-22 -4L0 26Z" fill="#FFB21A"/><path d="M0 -28L22 -4H0Z" fill="#FF6A45"/><path d="M0 -28L-22 -4H0Z" fill="#FFD25E"/><path d="M0 -28V26M-22 -4H22" stroke="#7A2A08" stroke-width=".8"/></g>`;
  s += `<g transform="translate(${x + 35} 45) rotate(-18) scale(.52)"><path d="M0 -28L20 -4L0 24Z" fill="#1C7BD0"/><path d="M0 -28L-20 -4L0 24Z" fill="#48B5E8"/><path d="M0 -28V24M-20 -4H20" stroke="#0B3F77" stroke-width="1.200"/></g><path d="M${x + 39} 57Q${x + 48} 68 ${x + 40} 78T${x + 46} 96" fill="none" stroke="#1C7BD0" stroke-width=".7"/>`;
  return s;
}

export function thong(w) {
  const rnd = hat(9); let s = '';
  const y0 = (x) => 4 + 6 * Math.abs(Math.sin((x / w) * Math.PI * Math.max(1, Math.round(w / 90))));
  for (let l = 0; l < 2; l++) { let d = ''; for (let x = -2; x < w + 2; x += 1.25) { const y = y0(x), a = rad(38 + rnd() * 104), k = 4.200 + rnd() * 4.200; d += `M${f(x)} ${f(y - 2 + rnd() * 2)}l${f(Math.cos(a) * k)} ${f(Math.sin(a) * k)}`; } s += `<path d="${d}" stroke="${l ? '#3E9A63' : '#1F6B45'}" stroke-width=".85" stroke-linecap="round" fill="none"/>`; }
  for (let i = 0; i < Math.round(w / 26); i++) { const x = 11 + i * 26, y = y0(x) + 9.500, m = ['#C8141E', '#E9B23C', '#F4F4F4'][i % 3]; s += `<path d="M${x} ${f(y - 7)}V${f(y - 3)}" stroke="#B98B32" stroke-width=".6"/><circle cx="${x}" cy="${f(y)}" r="3.400" fill="${m}" stroke="#7A0A10" stroke-width=".25"/><circle cx="${f(x - 1.100)}" cy="${f(y - 1.200)}" r=".9" fill="#fff" opacity=".75"/>`; }
  return s;
}
export function noel(rong) {
  const x = rong - 47;
  let s = '';
  for (const [a, b, k] of [[-58, 34, 1], [38, 30, 0.8], [-46, 62, 0.7], [44, 58, 1]]) { let d = ''; for (let i = 0; i < 6; i++) { const t = rad(60 * i), c = Math.cos(t), n = Math.sin(t); d += `M0 0L${f(c * 5)} ${f(n * 5)}M${f(c * 3.2)} ${f(n * 3.2)}L${f(c * 3.2 + Math.cos(t + 0.9) * 1.800)} ${f(n * 3.2 + Math.sin(t + 0.9) * 1.800)}M${f(c * 3.2)} ${f(n * 3.2)}L${f(c * 3.2 + Math.cos(t - 0.9) * 1.800)} ${f(n * 3.2 + Math.sin(t - 0.9) * 1.800)}`; } s += `<path d="${d}" transform="translate(${x + a} ${b}) scale(${k})" stroke="#8CC6DA" stroke-width=".6" fill="none" stroke-linecap="round"/>`; }
  s += `<rect x="${x - 3}" y="71" width="6" height="7" fill="#7A4A22"/>`;
  for (const [y, w, h, m] of [[72, 29, 21, '#1F6B45'], [59, 23, 19, '#2A8054'], [46, 17, 17, '#3E9A63']]) s += `<path d="M${x} ${y - h}L${x + w} ${y}Q${x + w * 0.66} ${y - 3} ${x + w * 0.33} ${y}T${x - w * 0.33} ${y}T${x - w} ${y}Z" fill="${m}"/>`;
  s += ngoi(x, 26, 6.500, '#F2B92E') + [[-14, 66, '#C8141E'], [9, 67, '#F2B92E'], [-4, 57, '#F2B92E'], [13, 55, '#C8141E'], [-9, 45, '#fff'], [5, 42, '#C8141E']].map(([a, b, m]) => `<circle cx="${x + a}" cy="${b}" r="2.300" fill="${m}"/>`).join('');
  return s + `<g transform="translate(${x + 25} 66)"><rect width="16" height="12" fill="#C8141E"/><rect x="-1" y="-3" width="18" height="4" fill="#E23A42"/><rect x="6.500" y="-3" width="3" height="15" fill="#F2B92E"/><path d="M8 -3Q2 -10 1 -5T8 -3Q14 -10 15 -5T8 -3Z" fill="#F2B92E"/></g>`;
}
