// Kiểm thử khói trên bản đã đóng gói: mở app, nhập liệu, in PDF, quay số, chụp màn hình.
const fs = require('node:fs');
const path = require('node:path');
module.exports = async ({ chinh, taoPdf, thuMuc, tepLuu, kemAnh, docBoVe, timAnh, taiAnh }) => {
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
  const nhap = (i, v) => js(`{const e=document.getElementById(${JSON.stringify(i)});e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}))}`);
  const bam = (q) => js(`document.querySelector(${JSON.stringify(q)}).click()`);
  const luuRa = () => JSON.parse(fs.readFileSync(tepLuu(), 'utf8'));
  await nhap('donVi', 'Công ty Hoa Mai'); await nhap('noiDung', 'Quà tất niên'); await nhap('dongPhu', '2027'); await nhap('donGia', '2000'); await nhap('tuSo', '1000'); await nhap('soLuong', '100');
  dung(await js(`document.querySelector('#ve svg').getAttribute('aria-label')==='Vé số 1000'`), 'xem trước vé 1000');

  // dán danh sách giải, hình tự chọn theo tên
  await bam('#t-quay'); await bam('#dan-ds'); await cho(`document.getElementById('hop').open`, 'hộp danh sách');
  await js(`document.getElementById('ds-dan').value=${JSON.stringify('01 Xe máy tay ga\n01 Tủ lạnh 4 cửa\n02 Máy giặt\n02 Máy lọc nước\n02 Điện thoại\n05 Máy lọc không khí\n05 Nồi cơm điện\n02 Loa karaoke\n02 Máy nước nóng')};document.querySelector('#hop button[value=ok]').click()`);
  await cho(`document.querySelectorAll('#bay button').length===9`, 'chín bục giải');
  await cho(`[...document.querySelectorAll('#san img')].filter(i=>i.getAttribute('src')).every(i=>i.complete&&i.naturalWidth)`, 'mọi hình sân khấu');
  await nghi(2600); await chup('1-bay-giai');
  dung(await js(`document.querySelector('#bay button:last-child .chan').textContent`) === '01 Xe máy tay ga', 'món lớn nhất đứng giữa');

  await bam('#t-in'); await nghi(500); await chup('2-in-ve');
  await bam('#cac-mau [data-v=codien]'); await nghi(200); await chup('3-co-dien'); await bam('#cac-mau [data-v=nhungdo]');
  await nghi(600);
  let tt = luuRa();
  dung(tt.ve.mau === 'nhungdo' && tt.ve.donGia === 2000 && tt.giai.length === 9 && tt.giai.at(-1).ten === 'Xe máy tay ga', 'tự lưu xuống máy');
  const hinh = ['xemay', 'tulanh', 'maygiat', 'locnuoc', 'dienthoai'].map((x) => `img/${x}.webp`);
  const pdf = await taoPdf({ loai: 've', ve: tt.ve, hinh });
  fs.writeFileSync(path.join(thuMuc, 've.pdf'), pdf);
  dung(dem(pdf) === 20, `PDF 100 vé có 20 tờ (đếm được ${dem(pdf)}, ${(pdf.length / 1e6).toFixed(1)} MB)`);

  // ảnh riêng: nền công ty cho sân khấu và vé, ảnh giải nền trắng được tách nền
  const anhThu = await js(`(async()=>{const c=document.createElement('canvas');c.width=1600;c.height=900;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,1600,900);g.addColorStop(0,'#04364a');g.addColorStop(1,'#0c8a7a');x.fillStyle=g;x.fillRect(0,0,1600,900);x.fillStyle='rgba(255,255,255,.10)';for(let i=0;i<14;i++){x.beginPath();x.arc(120*i,860-(i%5)*130,150,0,7);x.fill()}
    const d=document.createElement('canvas');d.width=600;d.height=600;const y=d.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,600,600);y.fillStyle='#1d6fd1';y.beginPath();y.arc(300,300,180,0,7);y.fill();return [c.toDataURL('image/jpeg',.9),d.toDataURL('image/png')]})()`);
  const tep = (u, loai) => `(()=>{const b=atob(${JSON.stringify(u.split(',')[1])}),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);const d=new DataTransfer();d.items.add(new File([a],'x',{type:${JSON.stringify(loai)}}));return d})()`;
  await bam('#t-quay');
  await js(`document.querySelector('#ds-giai .hinh').click()`); await cho(`document.getElementById('hop-anh').open`, 'hộp ảnh'); await nghi(500); await chup('4-chon-anh');
  await js(`document.getElementById('hop-anh').dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:${tep(anhThu[1], 'image/png')}}))`);
  await cho(`document.getElementById('ha-bao').textContent.startsWith('Đã tách nền')`, 'tách nền ảnh giải');
  dung(luuRa().giai[0].anh.startsWith('anh:'), 'ảnh giải lưu vào kho');
  if (process.env.CYBERLOTTER_MANG) { // chỉ chạy trên GitHub, nơi có mạng ngoài
    const r = await timAnh('Honda motor scooter'); console.log('OK tìm ảnh mạng:', r.anh.length, 'ảnh', r.loi ? '(LỖI)' : '');
    if (r.anh.length) { const u = await taiAnh(r.anh[0].to); console.log('OK tải ảnh mạng:', u.slice(0, 22), Math.round(u.length / 1365), 'KB,', r.anh[0].nguon); await nhap('ha-tu', 'Honda motor scooter'); await js(`document.querySelector('#ha-tim button').click()`); await cho(`[...document.querySelectorAll('#ha-kq img')].filter(i=>i.naturalWidth).length>=6`, 'lưới ảnh mạng', 45000); await js(`document.getElementById('ha-kq').scrollIntoView()`); await chup('5-tim-anh'); }
  }
  await bam('#ha-san [data-k=noicom]'); await bam('#ha-xong'); // trả lại hình có sẵn để ảnh chụp giới thiệu cho đẹp
  await js(`document.getElementById('san').dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:${tep(anhThu[0], 'image/jpeg')}}))`);
  await cho(`document.getElementById('san').classList.contains('rieng')&&document.getElementById('phong-anh').naturalWidth===1600`, 'nền công ty'); await nghi(700); await chup('6-nen-cong-ty');
  await bam('#t-in'); await js(`document.querySelector('.than').dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:${tep(anhThu[0], 'image/jpeg')}}))`);
  await cho(`document.querySelector('#cac-mau [data-v=anhcongty]').getAttribute('aria-checked')==='true'`, 'vé nền công ty'); await nghi(700); await chup('7-ve-nen-cong-ty');
  // lưu ra tệp rồi mở lại: ảnh đi kèm
  tt = luuRa(); const goi = path.join(thuMuc, 'thu.cyberlotter'); fs.writeFileSync(goi, kemAnh(tt));
  const lai = docBoVe(goi); dung(Object.keys(JSON.parse(fs.readFileSync(goi, 'utf8')).anh).length === 1 && lai.tt.ve.anhNen === tt.ve.anhNen && !lai.tt.anh, 'tệp bộ vé mang theo ảnh');
  await js(`document.querySelector('#cac-mau [data-v=nhungdo]').click()`);

  await bam('#t-quay'); await bam('#nen-chon [data-v=do]'); await nhap('chuaBan', '1090-1099');
  await bam('#ve-bay'); await nghi(1700); await chup('8-truoc-khi-quay');
  const quayXong = () => cho(`document.getElementById('doc-kq').textContent.startsWith('Vé số')&&!document.getElementById('khung-so').classList.contains('chay')`, 'bánh số dừng');
  for (let i = 0; i < 3; i++) { // ba lượt của cùng một giải
    await bam('#quay');
    if (i === 0) { await nghi(1500); await chup('9-dang-quay'); } else await nghi(400);
    await quayXong();
    const sau = luuRa().ketQua;
    const hien = await js(`[...document.querySelectorAll('#so-quay>div')].map(d=>{const r=d.getBoundingClientRect();return [...d.querySelectorAll('b')].find(b=>Math.abs(b.getBoundingClientRect().top-r.top)<2)?.textContent}).join('')`);
    dung(sau.length === i + 1 && hien === String(sau[i].so) && sau[i].so < 1090, `lượt ${i + 1}: bánh số dừng đúng ${hien}`);
  }
  await nghi(700); await chup('10-trung-giai');
  await js(`document.querySelector('#bang button').click()`); await nghi(300);
  await js(`document.getElementById('hop').close('vang')`);
  await nghi(300);
  dung(luuRa().ketQua.filter((k) => k.vang).length === 1, 'báo vắng mặt');
  // quay hết các giải còn lại, qua cả bước giới thiệu giải kế
  for (let i = 0; i < 80 && !(await js(`document.getElementById('quay').hidden`)); i++) {
    await bam('#quay'); await nghi(60);
    await cho(`!document.getElementById('quay').disabled||document.getElementById('quay').hidden`, 'xong lượt');
  }
  await nghi(1500); await chup('11-giai-cuoi');
  await bam('#ve-bay'); await nghi(1700); await chup('12-da-trao');
  const het = luuRa();
  dung(het.ketQua.filter((k) => !k.vang).length === 22 && new Set(het.ketQua.map((k) => k.so)).size === het.ketQua.length, 'quay đủ 22 suất, không số nào ra hai lần');
  const bb = await taoPdf({ loai: 'bienban', tt: het });
  fs.writeFileSync(path.join(thuMuc, 'bien-ban.pdf'), bb);
  dung(dem(bb) >= 1 && dem(bb) <= 2, `biên bản ${dem(bb)} trang`);
  console.log('SMOKE_OK', process.platform, process.versions.electron);
};
