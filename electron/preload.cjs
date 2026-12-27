const { contextBridge, ipcRenderer } = require('electron');
const g = (ten) => (...a) => ipcRenderer.invoke(ten, ...a);
contextBridge.exposeInMainWorld('may', {
  doc: g('doc'), ghi: g('ghi'), in: g('in'), pdf: g('pdf'), moPdf: g('mo-pdf'),
  luuBoVe: g('luu-bo-ve'), moBoVe: g('mo-bo-ve'), toanManHinh: g('toan-man-hinh'), phienBan: g('phien-ban'),
  tepCho: g('tep-cho'), khiCoTep: (f) => ipcRenderer.on('co-tep', () => f()),
  khiToanManHinh: (f) => ipcRenderer.on('toan-man-hinh', (_e, b) => f(b)),
});
