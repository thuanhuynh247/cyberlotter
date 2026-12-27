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
