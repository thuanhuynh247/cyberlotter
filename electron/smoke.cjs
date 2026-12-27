// Kiểm thử khói trên bản đã đóng gói: mở app, nhập liệu, in PDF, quay số, chụp màn hình.
const fs = require('node:fs');
const path = require('node:path');
module.exports = async ({ chinh, taoPdf, thuMuc, tepLuu }) => {
  fs.mkdirSync(thuMuc, { recursive: true });
  const js = (s) => chinh.webContents.executeJavaScript(s, true);
  const cho = async (dk, ten, ms = 20000) => { const t = Date.now(); while (!(await js(dk))) { if (Date.now() - t > ms) throw new Error(`Quá giờ: ${ten}`); await new Promise((r) => setTimeout(r, 120)); } };
  const nghi = (ms) => new Promise((r) => setTimeout(r, ms));
  const chup = async (ten) => { await nghi(350); fs.writeFileSync(path.join(thuMuc, `${ten}.png`), (await chinh.webContents.capturePage()).toPNG()); };
  const dem = (b) => (b.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  const dung = (dk, ten) => { if (!dk) throw new Error(`Sai: ${ten}`); console.log('OK', ten); };
  if (process.env.CYBERLOTTER_SIZE) { const [w, h] = process.env.CYBERLOTTER_SIZE.split('x').map(Number); chinh.setSize(w, h); }
  chinh.webContents.on('console-message', (e) => { if (e.level === 'error') console.log('LOI_TRANG', e.message); });

  await cho('document.documentElement.dataset.sanSang==="1"', 'giao diện sẵn sàng');
  await js(`{const n=(i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};n('donVi','Trường Tiểu học Thanh Toàn');n('donGia','2000');n('tuSo','1000');n('soLuong','100')}`);
  dung(await js(`document.querySelector('#ve svg').getAttribute('aria-label')==='Vé số 1000'`), 'xem trước vé 1000');
  await chup('1-in-ve');
  await js(`document.querySelector('#cac-mau [data-v=maivang]').click()`);
  await nghi(600);
  const tt = JSON.parse(fs.readFileSync(tepLuu(), 'utf8'));
  dung(tt.ve.mau === 'maivang' && tt.ve.donGia === 2000, 'tự lưu xuống máy');
  await chup('2-mai-vang');
  const pdf = await taoPdf({ loai: 've', ve: tt.ve });
  fs.writeFileSync(path.join(thuMuc, 've.pdf'), pdf);
  dung(dem(pdf) === 20, `PDF 100 vé có 20 tờ (đếm được ${dem(pdf)})`);
  for (const mau of ['codien', 'daohong', 'trungthu', 'gayquy']) fs.writeFileSync(path.join(thuMuc, `ve-${mau}.pdf`), await taoPdf({ loai: 've', ve: { ...tt.ve, mau, soLuong: 10, moiTo: mau === 'daohong' ? 10 : 5 } }));

  await js(`document.getElementById('t-quay').click()`);
  await js(`{const e=document.getElementById('chuaBan');e.value='1090-1099';e.dispatchEvent(new Event('input',{bubbles:true}))}`);
  await chup('3-truoc-khi-quay');
  for (let i = 0; i < 3; i++) { // ba lượt của cùng một giải
    await js(`document.getElementById('quay').click()`);
    if (i === 0) { await nghi(1500); await chup('4-dang-quay'); }
    await cho(`document.getElementById('doc-kq').textContent.startsWith('Vé số')`, 'bánh số dừng');
    const sau = JSON.parse(fs.readFileSync(tepLuu(), 'utf8')).ketQua;
    const hien = await js(`[...document.querySelectorAll('#so-quay>div')].map(d=>{const r=d.getBoundingClientRect();return [...d.querySelectorAll('b')].find(b=>Math.abs(b.getBoundingClientRect().top-r.top)<2)?.textContent}).join('')`);
    dung(sau.length === i + 1 && hien === String(sau[i].so) && sau[i].so < 1090, `lượt ${i + 1}: bánh số dừng đúng ${hien}`);
  }
  await chup('5-ket-qua');
  await js(`document.querySelector('#bang button').click()`); await chup('6-nguoi-trung');
  await js(`document.getElementById('hop').close('vang')`);
  await nghi(300);
  const cuoi = JSON.parse(fs.readFileSync(tepLuu(), 'utf8'));
  dung(cuoi.ketQua.filter((k) => k.vang).length === 1, 'báo vắng mặt');
  // quay hết các giải còn lại, qua cả bước giới thiệu giải kế
  for (let i = 0; i < 40 && !(await js(`document.getElementById('quay').hidden`)); i++) {
    await js(`document.getElementById('quay').click()`);
    await cho(`!document.getElementById('quay').disabled||document.getElementById('quay').hidden`, 'xong lượt');
    if (i === 6) await chup('7-giua-chung');
  }
  await chup('8-xong');
  const het = JSON.parse(fs.readFileSync(tepLuu(), 'utf8'));
  dung(het.ketQua.filter((k) => !k.vang).length === 11 && new Set(het.ketQua.map((k) => k.so)).size === het.ketQua.length, 'quay đủ 11 giải, không số nào ra hai lần');
  const bb = await taoPdf({ loai: 'bienban', tt: het });
  fs.writeFileSync(path.join(thuMuc, 'bien-ban.pdf'), bb);
  dung(dem(bb) === 1, 'biên bản một trang');
  console.log('SMOKE_OK', process.platform, process.versions.electron);
};
