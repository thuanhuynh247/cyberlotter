import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const doc = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
test('trang web dùng đúng mã Bingo và mẫu vé của ứng dụng', () => { for (const f of ['bingo.js', 'core.js', 'the.js', 'ticket.js', 'art.js']) assert.equal(doc(`web/js/${f}`), doc(`app/js/${f}`), `${f}: chạy lại node scripts/web.mjs`); });
test('mọi tệp trang web gọi tới đều có', () => {
  const h = doc('web/index.html'), c = doc('web/style.css'), s = doc('web/site.js');
  const t = [...h.matchAll(/(?:src|href)="((?:img|fonts|js)\/[^"]+|[\w-]+\.(?:css|js))"/g), ...h.matchAll(/srcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(' ')[0])), u = [...s.matchAll(/'(img\/[\w-]+\.\w+)'/g), ...c.matchAll(/url\((img\/[^)]+)\)/g)].map((m) => m[1]);
  for (const x of new Set([...t, ...u])) assert.ok(existsSync(new URL(`../web/${x}`, import.meta.url)), x);
});
