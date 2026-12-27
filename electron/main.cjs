const { app, BrowserWindow, Menu, dialog, ipcMain, net, protocol, screen, session, shell } = require('electron');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const path = require('node:path');

const GOC = path.join(__dirname, '..', 'app');
const TEN = 'CyberLotter';
const KHOI = process.env.CYBERLOTTER_SMOKE; // thư mục ghi kết quả kiểm thử khói
if (process.env.CYBERLOTTER_DATA) app.setPath('userData', process.env.CYBERLOTTER_DATA);
app.setAppUserModelId('vn.cyberlotter.app');

// Tắt các kết nối nền của Chromium: ứng dụng không cần mạng
for (const s of ['disable-component-update', 'disable-background-networking', 'disable-domain-reliability', 'no-pings']) app.commandLine.appendSwitch(s);

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();

let chinh = null;
// Bấm đúp vào tệp .cyberlotter: Windows truyền đường dẫn qua tham số dòng lệnh
const timTep = (argv) => argv.slice(1).find((a) => /\.cyberlotter$/i.test(a) && fs.existsSync(a)) || null;
let tepCho = timTep(process.argv);
function docBoVe(tep) {
  const ten = path.basename(tep);
  try { return { tt: JSON.parse(fs.readFileSync(tep, 'utf8')), ten }; } catch { return { loi: true, ten }; }
}
const tepLuu = () => path.join(app.getPath('userData'), 'bo-ve-dang-lam.json');

// Ghi ra tệp tạm rồi đổi tên: mất điện giữa chừng cũng không hỏng kết quả quay số
function ghiAnToan(tep, noiDung) {
  const tam = `${tep}.tam`;
  const fd = fs.openSync(tam, 'w');
  try { fs.writeSync(fd, noiDung); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tam, tep);
}

const webPreferences = () => ({ contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false });

function moCuaSo() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  chinh = new BrowserWindow({
    width: Math.min(1360, width), height: Math.min(820, height), minWidth: 1040, minHeight: 640,
    title: TEN, backgroundColor: '#BFD9FB', show: false,
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    titleBarStyle: 'hidden', titleBarOverlay: { color: '#0A4FCB', symbolColor: '#FFFFFF', height: 46 },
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

async function inRaMay(viec) {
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
  goi('doc', () => { try { return JSON.parse(fs.readFileSync(tepLuu(), 'utf8')); } catch { return null; } });
  goi('ghi', (tt) => { fs.mkdirSync(app.getPath('userData'), { recursive: true }); ghiAnToan(tepLuu(), JSON.stringify(tt)); return true; });
  goi('in', inRaMay);
  goi('pdf', async (viec, goiY) => {
    const r = await dialog.showSaveDialog(chinh, { title: 'Lưu PDF', defaultPath: path.join(app.getPath('documents'), `${tenTep(goiY)}.pdf`), filters: [{ name: 'PDF', extensions: ['pdf'] }] });
    if (r.canceled) return null;
    fs.writeFileSync(r.filePath, await taoPdf(viec));
    tepVuaLuu = r.filePath;
    return path.basename(r.filePath);
  });
  goi('mo-pdf', () => (tepVuaLuu ? shell.openPath(tepVuaLuu) : ''));
  goi('luu-bo-ve', async (tt, goiY) => {
    const r = await dialog.showSaveDialog(chinh, { title: 'Lưu bộ vé', defaultPath: path.join(app.getPath('documents'), `${tenTep(goiY)}.cyberlotter`), filters: [{ name: 'Bộ vé CyberLotter', extensions: ['cyberlotter'] }] });
    if (r.canceled) return null;
    ghiAnToan(r.filePath, JSON.stringify(tt, null, 1));
    return path.basename(r.filePath);
  });
  goi('mo-bo-ve', async () => {
    const r = await dialog.showOpenDialog(chinh, { title: 'Mở bộ vé', properties: ['openFile'], filters: [{ name: 'Bộ vé CyberLotter', extensions: ['cyberlotter', 'json'] }] });
    if (r.canceled) return null;
    return docBoVe(r.filePaths[0]);
  });
  goi('tep-cho', () => { const t = tepCho; tepCho = null; return t && docBoVe(t); });
  goi('toan-man-hinh', (bat) => chinh.setFullScreen(bat === undefined ? !chinh.isFullScreen() : !!bat));
  goi('phien-ban', () => app.getVersion());
}
let tepVuaLuu = null;

app.whenReady().then(async () => {
  protocol.handle('app', (req) => {
    const u = new URL(req.url);
    const tep = path.normalize(path.join(GOC, decodeURIComponent(u.pathname)));
    if (u.host !== 'cyberlotter' || !tep.startsWith(GOC + path.sep)) return new Response('', { status: 404 });
    return net.fetch(pathToFileURL(tep).toString());
  });
  // Ứng dụng chạy hoàn toàn trên máy: không xin quyền gì, không gọi ra mạng
  session.defaultSession.setPermissionRequestHandler((_w, _q, tra) => tra(false));
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (_d, tra) => tra({ cancel: true }));
  session.defaultSession.setSpellCheckerEnabled(false); // nếu không, Chromium tự tải từ điển chính tả
  Menu.setApplicationMenu(null);
  dangKy();
  moCuaSo();
  if (KHOI) {
    try { await require('./smoke.cjs')({ chinh, taoPdf, thuMuc: KHOI, tepLuu }); app.exit(0); } catch (e) { console.error('SMOKE_FAIL', e); app.exit(1); }
  }
});
app.on('second-instance', (_e, argv) => { if (chinh) { tepCho = timTep(argv); if (tepCho) chinh.webContents.send('co-tep'); if (chinh.isMinimized()) chinh.restore(); chinh.focus(); } });
app.on('window-all-closed', () => { if (!KHOI) app.quit(); });
