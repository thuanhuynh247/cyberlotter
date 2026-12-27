import test from 'node:test';
import assert from 'node:assert/strict';
import { tachNen } from '../app/js/anh.js';

const tao = (w, h, mau) => { const d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d.set([...mau(x, y), 255], (y * w + x) * 4); return d; };
const a = (d, w, x, y) => d[(y * w + x) * 4 + 3];

test('tách nền trắng có nhiễu, giữ phần trắng nằm trong vật', () => {
  let s = 1; const nhieu = () => { s = (s * 16807) % 2147483647; return (s % 9) - 4; };
  const W = 200, d = tao(W, W, (x, y) => { const r = Math.hypot(x - 100, y - 100); if (r < 20) return [255, 255, 255]; if (r < 70) return [40, 60, 160]; const n = 250 + nhieu(); return [n, n, n]; });
  assert.equal(tachNen(d, W, W), true);
  assert.equal(a(d, W, 2, 2), 0); assert.equal(a(d, W, 100, 45), 255); assert.equal(a(d, W, 100, 100), 255);
});
test('ảnh chụp có cảnh phía sau thì giữ nguyên', () => {
  const W = 120, d = tao(W, W, (x, y) => [x * 2, y * 2, (x * y) % 255]);
  assert.equal(tachNen(d, W, W), false);
  assert.ok(d.every((v, i) => i % 4 !== 3 || v === 255));
});
test('ảnh trắng trơn không bị xoá sạch', () => {
  const W = 60, d = tao(W, W, () => [255, 255, 255]);
  assert.equal(tachNen(d, W, W), false);
});
