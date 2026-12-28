const { contextBridge, ipcRenderer } = require('electron');
const g = (ten) => (...a) => ipcRenderer.invoke(ten, ...a);
contextBridge.exposeInMainWorld('may', {
  ds: g('ds'), ghi: g('ghi'), maMoi: g('ma-moi'), dangMo: g('dang-mo'), xoa: g('xoa'), hoanTac: g('hoan-tac'), chepChu: g('chep-chu'), moTrangTai: g('mo-trang-tai'), in: g('in'), pdf: g('pdf'), moPdf: g('mo-pdf'), luuExcel: g('luu-excel'), khiTienDo: (f) => ipcRenderer.on('tien-do', (_e, i, n) => f(i, n)),
  luuBoVe: g('luu-bo-ve'), moBoVe: g('mo-bo-ve'), toanManHinh: g('toan-man-hinh'), phienBan: g('phien-ban'),
  luuAnh: g('luu-anh'), anhDaChep: g('anh-da-chep'), timAnh: g('tim-anh'), taiAnh: g('tai-anh'), moGoogle: g('mo-google'),
  tepCho: g('tep-cho'), khiCoTep: (f) => ipcRenderer.on('co-tep', () => f()),
  khiToanManHinh: (f) => ipcRenderer.on('toan-man-hinh', (_e, b) => f(b)),
});
