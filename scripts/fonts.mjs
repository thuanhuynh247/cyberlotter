// Chép phông chữ (giấy phép OFL) từ @fontsource vào app/fonts và sinh fonts.css.
import { cpSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const want = [
  ['lexend', 'Lexend', [400, 500, 600, 700], ['normal']],
  ['tinos', 'Tinos', [400, 700], ['normal']],
  ['alfa-slab-one', 'Alfa Slab One', [400], ['normal']],
  ['yeseva-one', 'Yeseva One', [400], ['normal']],
  ['baloo-2', 'Baloo 2', [500, 800], ['normal']],
  ['mali', 'Mali', [600], ['normal']],
  ['lobster', 'Lobster', [400], ['normal']],
  ['bungee', 'Bungee', [400], ['normal']],
];
const range = {
  vietnamese: 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB',
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
};
mkdirSync('app/fonts', { recursive: true });
let css = '/* Sinh tự động bởi scripts/fonts.mjs */\n';
for (const [pkg, fam, weights, styles] of want)
  for (const w of weights) for (const st of styles) for (const sub of ['vietnamese', 'latin']) {
    const f = `${pkg}-${sub}-${w}-${st}.woff2`;
    cpSync(`node_modules/@fontsource/${pkg}/files/${f}`, `app/fonts/${f}`);
    css += `@font-face{font-family:"${fam}";font-style:${st};font-weight:${w};font-display:block;src:url("${f}") format("woff2");unicode-range:${range[sub]}}\n`;
  }
writeFileSync('app/fonts/fonts.css', css);
let lic = '';
for (const p of [...new Set(want.map((x) => x[0]))]) lic += `===== ${p} =====\n${readFileSync(`node_modules/@fontsource/${p}/LICENSE`, 'utf8')}\n\n`;
writeFileSync('app/fonts/GIAY-PHEP-OFL.txt', lic);
