// Chép phần dùng chung của ứng dụng sang trang giới thiệu (thư mục web) để thẻ, luật Bingo và vé trên web luôn giống trong app.
// Chạy lại sau khi sửa app/js: node scripts/web.mjs
import { cpSync, readFileSync, writeFileSync } from 'node:fs';
for (const f of ['bingo.js', 'core.js', 'the.js', 'ticket.js', 'art.js']) cpSync(`app/js/${f}`, `web/js/${f}`);
for (const f of ['bi-b', 'bi-i', 'bi-n', 'bi-g', 'bi-o', 'xemay', 'tulanh', 'maygiat', 'dienthoai', 'noicom']) cpSync(`app/img/${f}.webp`, `web/img/${f}.webp`);
for (const f of ['lua-do.jpg', 'at-solution-ngang.svg', 'bieutuong.webp']) cpSync(`app/img/${f}`, `web/img/${f}`);
// phông của thẻ và vé lấy từ app, phông của trang là Be Vietnam Pro và IBM Plex Mono theo bộ nhận diện AT SOLUTION
let css = readFileSync('app/fonts/fonts.css', 'utf8').replaceAll('font-display:block', 'font-display:swap');
for (const m of css.matchAll(/url\("([^"]+)"\)/g)) cpSync(`app/fonts/${m[1]}`, `web/fonts/${m[1]}`);
const vung = Object.fromEntries([...css.matchAll(/-(vietnamese|latin)-400-normal\.woff2"\) format\("woff2"\);unicode-range:([^}]+)\}/g)].map((m) => [m[1], m[2]]));
for (const [goi, ten, dam] of [['be-vietnam-pro', 'Be Vietnam Pro', [400, 600, 800]], ['ibm-plex-mono', 'IBM Plex Mono', [600]]])
  for (const w of dam) for (const v of ['vietnamese', 'latin']) { const f = `${goi}-${v}-${w}-normal.woff2`; cpSync(`node_modules/@fontsource/${goi}/files/${f}`, `web/fonts/${f}`); css += `@font-face{font-family:"${ten}";font-style:normal;font-weight:${w};font-display:swap;src:url("${f}") format("woff2");unicode-range:${vung[v]}}\n`; }
writeFileSync('web/fonts/fonts.css', css.replace('scripts/fonts.mjs', 'scripts/web.mjs'));
writeFileSync('web/fonts/GIAY-PHEP-OFL.txt', readFileSync('app/fonts/GIAY-PHEP-OFL.txt', 'utf8') + ['be-vietnam-pro', 'ibm-plex-mono'].map((p) => `===== ${p} =====\n${readFileSync(`node_modules/@fontsource/${p}/LICENSE`, 'utf8')}\n`).join('\n'));
