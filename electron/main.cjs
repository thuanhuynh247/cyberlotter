const { app, BrowserWindow, Menu, clipboard, dialog, ipcMain, net, protocol, screen, session, shell } = require('electron');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { taoXlsx } = require('./xlsx.cjs');

const GOC = path.join(__dirname, '..', 'app');
const TEN = 'Xổ Số Vui';
const KHOI = process.env.XSV_SMOKE; // thư mục ghi kết quả kiểm thử khói
if (process.env.XSV_DATA) app.setPath('userData', process.env.XSV_DATA);
app.setAppUserModelId('vn.atsolution.xosovui');

// Tắt các kết nối nền của Chromium: ứng dụng không cần mạng
for (const s of ['disable-component-update', 'disable-background-networking', 'disable-domain-reliability', 'no-pings']) app.commandLine.appendSwitch(s);

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();

let chinh = null;
// Bấm đúp vào tệp .xosovui (hoặc .cyberlotter của bản cũ): Windows truyền đường dẫn qua tham số dòng lệnh
const timTep = (argv) => argv.slice(1).find((a) => /\.(xosovui|cyberlotter)$/i.test(a) && fs.existsSync(a)) || null;
let tepCho = timTep(process.argv);
function docBoVe(tep) {
  const ten = path.basename(tep);
  try {
    const { anh, ...tt } = JSON.parse(fs.readFileSync(tep, 'utf8'));
    // ảnh đi kèm tệp được chép vào kho ảnh trên máy; tên là mã băm nên không ghi đè nhầm
    for (const b64 of Object.values(anh && typeof anh === 'object' ? anh : {})) if (typeof b64 === 'string') { try { catAnh(Buffer.from(b64, 'base64')); } catch { /* bỏ qua ảnh hỏng */ } }
    return { tt, ten };
  } catch { return { loi: true, ten }; }
}

// ---------- kho ảnh: mỗi ảnh một tệp, tên theo mã băm nội dung ----------
const TEN_ANH = /^[a-f0-9]{32}\.(png|jpg|webp)$/;
const khoAnh = () => path.join(app.getPath('userData'), 'anh');
function duoiAnh(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return 'png';
  if (b.length > 24 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.length > 24 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
}
function catAnh(b) {
  const duoi = duoiAnh(b);
  if (!duoi || b.length > 40e6) throw new Error('Không phải ảnh PNG, JPG hoặc WebP');
  const ten = `${crypto.createHash('sha256').update(b).digest('hex').slice(0, 32)}.${duoi}`;
  fs.mkdirSync(khoAnh(), { recursive: true });
  const tep = path.join(khoAnh(), ten);
  if (!fs.existsSync(tep)) ghiAnToan(tep, b);
  return ten;
}
function kemAnh(tt) {
  const chu = JSON.stringify(tt), anh = {};
  for (const [, ten] of chu.matchAll(/"anh:([a-f0-9]{32}\.(?:png|jpg|webp))"/g)) { try { anh[ten] = fs.readFileSync(path.join(khoAnh(), ten)).toString('base64'); } catch { /* ảnh đã bị xoá */ } }
  return JSON.stringify({ ...tt, anh });
}

// ---------- tìm và tải ảnh trên mạng: phiên riêng, chỉ chạy khi người dùng bấm tìm ----------
const UA = `XoSoVui/${app.getVersion()} (https://github.com/thuanhuynh247/cyberlotter)`;
const mang = () => session.fromPartition('tai-anh');
async function goiMang(url, han = 15000) {
  const u = new URL(url);
  if (u.protocol !== 'https:') throw new Error('Chỉ nhận địa chỉ https');
  const r = await mang().fetch(u.href, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(han), credentials: 'omit' });
  if (!r.ok) throw new Error(`Máy chủ trả lời ${r.status}`);
  return r;
}
async function taiAnh(url) {
  const r = await goiMang(url, 25000), loai = (r.headers.get('content-type') || '').split(';')[0].trim();
  if (!/^image\/(png|jpeg|webp|gif|avif|bmp)$/.test(loai)) throw new Error('Địa chỉ này không phải ảnh');
  if (+(r.headers.get('content-length') || 0) > 25e6) throw new Error('Ảnh quá lớn');
  const b = Buffer.from(await r.arrayBuffer());
  if (b.length > 25e6) throw new Error('Ảnh quá lớn');
  return `data:${loai};base64,${b.toString('base64')}`;
}
const chuTran = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
async function timOpenverse(q) {
  const p = new URLSearchParams({ q, page_size: '20', license_type: 'commercial', mature: 'false' });
  const j = await (await goiMang(`https://api.openverse.org/v1/images/?${p}`)).json();
  return (j.results || []).map((x) => ({ nho: x.thumbnail, to: x.url, ten: chuTran(x.title).slice(0, 80), nguon: `${chuTran(x.creator).slice(0, 60) || 'Không rõ tác giả'}, ${/^(cc0|pdm)$/.test(x.license) ? 'phạm vi công cộng' : `CC ${String(x.license).toUpperCase()} ${x.license_version || ''}`.trim()}` }));
}
async function timCommons(q) {
  const p = new URLSearchParams({ action: 'query', format: 'json', generator: 'search', gsrnamespace: '6', gsrlimit: '20', gsrsearch: `${q} filetype:bitmap`, prop: 'imageinfo', iiprop: 'url|mime|extmetadata', iiurlwidth: '1000', iiextmetadatafilter: 'Artist|LicenseShortName' });
  const j = await (await goiMang(`https://commons.wikimedia.org/w/api.php?${p}`)).json();
  return Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index).filter((x) => /^image\/(png|jpeg|webp)$/.test(x.imageinfo?.[0]?.mime)).map((x) => {
    const i = x.imageinfo[0], m = i.extmetadata || {}, t = i.thumburl || i.url;
    return { nho: t.replace(/\/1000px-/, '/330px-'), to: t, ten: chuTran(x.title.replace(/^File:|\.\w+$/g, '')).slice(0, 80), nguon: `${chuTran(m.Artist?.value).slice(0, 60) || 'Không rõ tác giả'}, ${chuTran(m.LicenseShortName?.value) || 'Wikimedia Commons'}` };
  });
}
async function timAnh(q) {
  q = String(q || '').trim().slice(0, 120);
  if (!q) return { anh: [] };
  const [a, b] = await Promise.allSettled([timOpenverse(q), timCommons(q)]);
  if (a.status === 'rejected' && b.status === 'rejected') { console.warn('tim-anh', a.reason?.message, b.reason?.message); return { loi: true, anh: [] }; }
  const x = a.value || [], y = b.value || [], anh = [], co = new Set();
  for (let i = 0; i < Math.max(x.length, y.length); i++) for (const k of [y[i], x[i]]) if (k?.to && k.nho && !co.has(k.to)) { co.add(k.to); anh.push(k); }
  return { anh: anh.slice(0, 30) };
}

// ---------- kho chương trình: mỗi chương trình một tệp ----------
const MA = /^[a-z0-9]{4,32}$/;
const thuMucCT = () => path.join(app.getPath('userData'), 'chuong-trinh');
const thuMucXoa = () => path.join(app.getPath('userData'), 'da-xoa');
const tepCT = (ma) => { if (!MA.test(String(ma))) throw new Error('Mã chương trình không hợp lệ'); return path.join(thuMucCT(), `${ma}.json`); };
const tepCaiDat = () => path.join(app.getPath('userData'), 'cai-dat.json');
const maMoi = () => Date.now().toString(36) + crypto.randomBytes(3).toString('hex');
const docJson = (t) => { try { return JSON.parse(fs.readFileSync(t, 'utf8')); } catch { return null; } };
function dsChuongTrinh() {
  fs.mkdirSync(thuMucCT(), { recursive: true });
  return fs.readdirSync(thuMucCT()).filter((f) => /^[a-z0-9]{4,32}\.json$/.test(f)).map((f) => ({ ma: f.slice(0, -5), sua: fs.statSync(path.join(thuMucCT(), f)).mtimeMs, tt: docJson(path.join(thuMucCT(), f)) })).filter((x) => x.tt).sort((a, b) => b.sua - a.sua);
}
// Bản 2.x (CyberLotter) chỉ giữ một bộ vé: chuyển sang kho mới một lần, tệp cũ để nguyên
function chuyenBanCu() {
  const caiDat = docJson(tepCaiDat()) || {};
  if (caiDat.daChuyen) return;
  const goc = [app.getPath('userData'), path.join(app.getPath('appData'), 'CyberLotter'), path.join(app.getPath('appData'), 'cyberlotter')];
  for (const g of process.env.XSV_DATA ? goc.slice(0, 1) : goc) {
    const cu = docJson(path.join(g, 'bo-ve-dang-lam.json'));
    if (!cu?.ve) continue;
    try { if (fs.existsSync(path.join(g, 'anh')) && path.join(g, 'anh') !== khoAnh()) fs.cpSync(path.join(g, 'anh'), khoAnh(), { recursive: true, force: false }); } catch (e) { console.warn('chuyen anh', e.message); }
    fs.mkdirSync(thuMucCT(), { recursive: true });
    const ma = maMoi(); ghiAnToan(tepCT(ma), JSON.stringify(cu)); caiDat.dangMo = ma;
    break;
  }
  caiDat.daChuyen = true; fs.mkdirSync(app.getPath('userData'), { recursive: true }); ghiAnToan(tepCaiDat(), JSON.stringify(caiDat));
}

// Ghi ra tệp tạm rồi đổi tên: mất điện giữa chừng cũng không hỏng kết quả quay số
function ghiAnToan(tep, noiDung) {
  const tam = `${tep}.tam`;
  const fd = fs.openSync(tam, 'w');
  try { fs.writeFileSync(fd, noiDung); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tam, tep);
}

const webPreferences = () => ({ contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false });

function moCuaSo() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  chinh = new BrowserWindow({
    width: Math.min(1360, width), height: Math.min(820, height), minWidth: 1080, minHeight: 640,
    title: TEN, backgroundColor: '#3A050A', show: false,
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    titleBarStyle: 'hidden', titleBarOverlay: { color: '#2A0307', symbolColor: '#FFE2A0', height: 46 },
    webPreferences: { ...webPreferences(), preload: path.join(__dirname, 'preload.cjs') },
  });
  chinh.once('ready-to-show', () => chinh.show());
  chinh.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  chinh.webContents.on('will-navigate', (e) => e.preventDefault());
  chinh.on('enter-full-screen', () => chinh.webContents.send('toan-man-hinh', true));
  chinh.on('leave-full-screen', () => chinh.webContents.send('toan-man-hinh', false));
  chinh.loadURL('app://cyberlotter/index.html');
}

// Trang in dựng trong một cửa sổ ẩn, dùng chung mã vẽ vé với phần xem trước
async function dungTrangIn(viec) {
  const w = new BrowserWindow({ show: false, width: 900, height: 1200, webPreferences: webPreferences() });
  w.webContents.on('will-navigate', (e) => e.preventDefault());
  try {
    await w.loadURL('app://cyberlotter/print.html');
    await w.webContents.executeJavaScript(`window.dungTrang(${JSON.stringify(viec)})`);
    return w;
  } catch (e) { w.destroy(); throw e; }
}

async function taoPdf(viec) {
  const w = await dungTrangIn(viec);
  try { return await w.webContents.printToPDF({ printBackground: true, preferCSSPageSize: true }); } finally { w.destroy(); }
}

// Bộ lớn in một lần thì trình duyệt hết bộ nhớ: mỗi tập dựng trong một cửa sổ riêng, xong tập nào ghi ngay tập đó
const motTap = (viec, t) => { const { tap, ...v } = viec, trong = (x) => x[0] >= t.tu && x[0] < t.tu + t.sl; return { ...v, tap: { tu: t.tu, sl: t.sl }, van: t.van ? [t.van] : v.van, ...(v.nguoi ? { nguoi: v.nguoi.filter(trong) } : {}), ...(v.tt ? { tt: { ...v.tt, nguoi: v.tt.nguoi.filter(trong) } } : {}) }; };
async function luuCacTap(viec, thuMuc, bao = () => {}) {
  fs.mkdirSync(thuMuc, { recursive: true });
  for (const [i, t] of viec.tap.entries()) { bao(i + 1, viec.tap.length); fs.writeFileSync(path.join(thuMuc, `${tenTep(t.tep)}.pdf`), await taoPdf(motTap(viec, t))); }
}

async function inRaMay(viec) {
  if (Array.isArray(viec.tap)) viec = motTap(viec, viec.tap[0]);
  const w = await dungTrangIn(viec);
  try {
    return await new Promise((xong) => {
      w.webContents.print({ silent: false, printBackground: true, pageSize: 'A4', landscape: viec.ngang === true, margins: { marginType: 'none' } },
        (ok, lyDo) => xong({ ok, huy: !ok && /cancel/i.test(lyDo || ''), lyDo }));
    });
  } finally { w.destroy(); }
}

const tenTep = (s) => String(s).replace(/[<>:"/\\|?*\x00-\x1f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90) || TEN;

function dangKy() {
  const goi = (ten, ham) => ipcMain.handle(ten, async (e, ...a) => {
    if (e.senderFrame?.url !== 'app://cyberlotter/index.html') throw new Error('Nguồn gọi không hợp lệ');
    return ham(...a);
  });
  goi('ds', () => ({ ds: dsChuongTrinh(), dangMo: docJson(tepCaiDat())?.dangMo || '' }));
  goi('ghi', (ma, tt) => { fs.mkdirSync(thuMucCT(), { recursive: true }); ghiAnToan(tepCT(ma), JSON.stringify(tt)); return true; });
  goi('ma-moi', maMoi);
  goi('dang-mo', (ma) => { ghiAnToan(tepCaiDat(), JSON.stringify({ ...docJson(tepCaiDat()), dangMo: MA.test(String(ma)) ? ma : '' })); });
  goi('xoa', (ma) => { fs.mkdirSync(thuMucXoa(), { recursive: true }); fs.renameSync(tepCT(ma), path.join(thuMucXoa(), `${ma}.json`)); return true; });
  goi('hoan-tac', (ma) => { fs.renameSync(path.join(thuMucXoa(), path.basename(tepCT(ma))), tepCT(ma)); return true; });
  goi('chep-chu', (s) => { clipboard.writeText(String(s).slice(0, 2000)); });
  goi('mo-trang-tai', () => shell.openExternal('https://github.com/thuanhuynh247/cyberlotter/releases/latest'));
  goi('in', inRaMay);
  goi('pdf', async (viec, goiY) => {
    if (viec.tap?.length > 1) {
      const r = await dialog.showOpenDialog(chinh, { title: `Chọn nơi lưu ${viec.tap.length} tập PDF`, buttonLabel: 'Lưu vào đây', defaultPath: app.getPath('documents'), properties: ['openDirectory', 'createDirectory'] });
      if (r.canceled) return null;
      const thuMuc = path.join(r.filePaths[0], tenTep(goiY));
      await luuCacTap(viec, thuMuc, (i, n) => chinh.webContents.send('tien-do', i, n));
      tepVuaLuu = thuMuc;
      return `${viec.tap.length} tập vào thư mục ${path.basename(thuMuc)}`;
    }
    const r = await dialog.showSaveDialog(chinh, { title: 'Lưu PDF', defaultPath: path.join(app.getPath('documents'), `${tenTep(goiY)}.pdf`), filters: [{ name: 'PDF', extensions: ['pdf'] }] });
    if (r.canceled) return null;
    fs.writeFileSync(r.filePath, await taoPdf(viec));
    tepVuaLuu = r.filePath;
    return path.basename(r.filePath);
  });
  goi('luu-excel', async (bang, goiY) => {
    const r = await dialog.showSaveDialog(chinh, { title: 'Lưu tệp Excel', defaultPath: path.join(app.getPath('documents'), `${tenTep(goiY)}.xlsx`), filters: [{ name: 'Excel', extensions: ['xlsx'] }] });
    if (r.canceled) return null;
    fs.writeFileSync(r.filePath, taoXlsx(bang)); tepVuaLuu = r.filePath; return path.basename(r.filePath);
  });
  goi('mo-pdf', () => (tepVuaLuu ? shell.openPath(tepVuaLuu) : ''));
  goi('luu-bo-ve', async (tt, goiY) => {
    const r = await dialog.showSaveDialog(chinh, { title: 'Lưu chương trình ra tệp', defaultPath: path.join(app.getPath('documents'), `${tenTep(goiY)}.xosovui`), filters: [{ name: 'Chương trình Xổ Số Vui', extensions: ['xosovui'] }] });
    if (r.canceled) return null;
    ghiAnToan(r.filePath, kemAnh(tt));
    return path.basename(r.filePath);
  });
  goi('mo-bo-ve', async () => {
    const r = await dialog.showOpenDialog(chinh, { title: 'Mở chương trình', properties: ['openFile'], filters: [{ name: 'Chương trình Xổ Số Vui', extensions: ['xosovui', 'cyberlotter', 'json'] }] });
    if (r.canceled) return null;
    return docBoVe(r.filePaths[0]);
  });
  goi('tep-cho', () => { const t = tepCho; tepCho = null; return t && docBoVe(t); });
  goi('luu-anh', (url) => { const m = /^data:image\/(?:png|jpeg|webp);base64,(.+)$/s.exec(String(url)); if (!m) throw new Error('Ảnh không hợp lệ'); return `anh:${catAnh(Buffer.from(m[1], 'base64'))}`; });
  goi('anh-da-chep', () => { const i = clipboard.readImage(); return i.isEmpty() ? null : i.toDataURL(); });
  goi('tim-anh', timAnh);
  goi('tai-anh', taiAnh);
  goi('mo-google', (q) => shell.openExternal(`https://www.google.com/search?udm=2&q=${encodeURIComponent(String(q).slice(0, 200))}`));
  goi('toan-man-hinh', (bat) => chinh.setFullScreen(bat === undefined ? !chinh.isFullScreen() : !!bat));
  goi('phien-ban', () => app.getVersion());
}
let tepVuaLuu = null;

// Không tải từ điển chính tả: chặn ngay lúc phiên vừa được tạo
app.on('session-created', (s) => { s.setSpellCheckerEnabled(false); s.setSpellCheckerDictionaryDownloadURL('app://khong-dung/'); });

app.whenReady().then(async () => {
  protocol.handle('app', (req) => {
    const u = new URL(req.url);
    if (u.host === 'cyberlotter' && u.pathname.startsWith('/anh/')) {
      const ten = u.pathname.slice(5);
      return TEN_ANH.test(ten) && fs.existsSync(path.join(khoAnh(), ten)) ? net.fetch(pathToFileURL(path.join(khoAnh(), ten)).toString()) : new Response('', { status: 404 });
    }
    const tep = path.normalize(path.join(GOC, decodeURIComponent(u.pathname)));
    if (u.host !== 'cyberlotter' || !tep.startsWith(GOC + path.sep)) return new Response('', { status: 404 });
    return net.fetch(pathToFileURL(tep).toString());
  });
  // Giao diện không bao giờ tự gọi ra mạng; chỉ phiên tai-anh ở trên được gọi, khi người dùng bấm tìm ảnh
  session.defaultSession.setPermissionRequestHandler((_w, _q, tra) => tra(false));
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (_d, tra) => tra({ cancel: true }));
  Menu.setApplicationMenu(null);
  chuyenBanCu();
  dangKy();
  moCuaSo();
  if (KHOI) {
    try { await require('./smoke.cjs')({ chinh, taoPdf, luuCacTap, thuMuc: KHOI, dsChuongTrinh, kemAnh, docBoVe, timAnh, taiAnh }); app.exit(0); } catch (e) { console.error('SMOKE_FAIL', e); app.exit(1); }
  }
});
app.on('second-instance', (_e, argv) => { if (chinh) { tepCho = timTep(argv); if (tepCho) chinh.webContents.send('co-tep'); if (chinh.isMinimized()) chinh.restore(); chinh.focus(); } });
app.on('window-all-closed', () => { if (!KHOI) app.quit(); });
