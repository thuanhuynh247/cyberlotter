// Xử lý ảnh người dùng đưa vào: thu nhỏ, tách nền trơn, cắt sát vật. Làm hết trên máy.

const doc = (blob) => new Promise((ok, loi) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = loi; r.readAsDataURL(blob); });
async function moAnh(nguon) { // Blob hoặc data URL
  const i = new Image(); i.src = typeof nguon === 'string' ? nguon : await doc(nguon);
  await i.decode();
  return i;
}
function veLen(i, toiDa) {
  const w = i.naturalWidth || 1000, h = i.naturalHeight || 1000, k = Math.min(1, toiDa / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
  const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height);
  return c;
}

/** Tách nền trơn: loang từ mép ảnh vào, chỉ khi mép ảnh gần như một màu. Trả về true nếu đã tách. */
export function tachNen(d, w, h) {
  const mep = [];
  for (let x = 0; x < w; x += 2) mep.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y += 2) mep.push(y * w, y * w + w - 1);
  const giua = [0, 1, 2].map((k) => mep.map((p) => d[p * 4 + k]).sort((a, b) => a - b)[mep.length >> 1]);
  if (mep.some((p) => d[p * 4 + 3] < 250)) return false; // đã trong suốt sẵn
  const lech = (p) => Math.max(Math.abs(d[p * 4] - giua[0]), Math.abs(d[p * 4 + 1] - giua[1]), Math.abs(d[p * 4 + 2] - giua[2]));
  if (mep.filter((p) => lech(p) < 22).length < mep.length * 0.86) return false;
  const T0 = 16, T1 = 46, tham = new Uint8Array(w * h), hang = new Int32Array(w * h);
  let dau = 0, cuoi = 0;
  for (const p of mep) if (!tham[p] && lech(p) < T0) { tham[p] = 1; hang[cuoi++] = p; }
  while (dau < cuoi) {
    const p = hang[dau++], x = p % w;
    for (const q of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) {
      if (q < 0 || q >= w * h || tham[q]) continue;
      const l = lech(q);
      if (l < T0) { tham[q] = 1; hang[cuoi++] = q; } else tham[q] = 2; // viền: xử lý mềm bên dưới
    }
  }
  if (cuoi > w * h * 0.985) return false;
  for (let p = 0; p < w * h; p++) {
    if (tham[p] === 1) d[p * 4 + 3] = 0;
    else if (tham[p] === 2) {
      const a = Math.min(1, Math.max(0.08, (lech(p) - T0) / (T1 - T0)));
      d[p * 4 + 3] = Math.round(a * 255);
      for (let k = 0; k < 3; k++) d[p * 4 + k] = Math.min(255, Math.max(0, (d[p * 4 + k] - giua[k] * (1 - a)) / a)); // trả lại màu thật ở viền
    }
  }
  return true;
}
function catSat(c) {
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 12) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < x0) return c;
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0);
  return o;
}

/** Ảnh phần thưởng: nền trong suốt nếu tách được */
export async function anhGiai(nguon, tach = true) {
  const c = veLen(await moAnh(nguon), 1000), x = c.getContext('2d'), a = x.getImageData(0, 0, c.width, c.height);
  let daTach = false;
  if (tach) { daTach = tachNen(a.data, c.width, c.height); if (daTach) x.putImageData(a, 0, 0); }
  let trong = daTach;
  if (!trong) for (let i = 3; i < a.data.length; i += 4 * 37) if (a.data[i] < 250) { trong = true; break; }
  const o = trong ? catSat(c) : c;
  return { url: o.toDataURL(trong ? 'image/webp' : 'image/jpeg', 0.92), daTach, trong };
}
/** Ảnh nền sân khấu hoặc nền vé */
export async function anhNen(nguon) {
  const c = veLen(await moAnh(nguon), 2560);
  return { url: c.toDataURL('image/jpeg', 0.9), tiLe: c.width / c.height };
}
export const anhTuDan = (e) => [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'))?.getAsFile() || null;
export const anhTuTha = (e) => [...(e.dataTransfer?.files || [])].find((f) => f.type.startsWith('image/')) || null;
