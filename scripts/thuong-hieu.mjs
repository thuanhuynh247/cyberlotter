// Sinh mã QR tải ứng dụng (SVG). Logo AT Solution nằm ở app/img/at-solution.svg, thay tệp đó là đổi khắp ứng dụng.
import QR from 'qrcode-svg';
import { writeFileSync } from 'node:fs';
export const LINK = 'https://github.com/thuanhuynh247/cyberlotter/releases/latest';
const q = new QR({ content: LINK, ecl: 'H', padding: 0 }).qrcode, n = q.moduleCount;
let d = '';
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.modules[y][x]) { let l = 1; while (x + l < n && q.modules[y][x + l]) l++; d += `M${x + 4} ${y + 4}h${l}v1h-${l}z`; x += l; }
writeFileSync('app/img/qr-tai-app.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#4A070E"/></svg>`);
console.log('QR', n, 'ô');
