// Kiểm thử khói trên bản đã đóng gói: mở app, nhập liệu, in PDF, quay số, chụp màn hình.
const fs = require('node:fs');
const path = require('node:path');
module.exports = async ({ chinh, taoPdf, thuMuc, dsChuongTrinh, kemAnh, docBoVe, timAnh, taiAnh }) => {
  fs.mkdirSync(thuMuc, { recursive: true });
  const js = (s) => chinh.webContents.executeJavaScript(s, true);
  const cho = async (dk, ten, ms = 20000) => { const t = Date.now(); while (!(await js(dk))) { if (Date.now() - t > ms) throw new Error(`Quá giờ: ${ten}`); await new Promise((r) => setTimeout(r, 120)); } };
  const nghi = (ms) => new Promise((r) => setTimeout(r, ms));
  const chup = async (ten) => { await nghi(350); fs.writeFileSync(path.join(thuMuc, `${ten}.png`), (await chinh.webContents.capturePage()).toPNG()); };
  const dem = (b) => (b.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  const dung = (dk, ten) => { if (!dk) throw new Error(`Sai: ${ten}`); console.log('OK', ten); };
  if (process.env.XSV_SIZE) { const [w, h] = process.env.XSV_SIZE.split('x').map(Number); chinh.setSize(w, h); }
  chinh.webContents.on('console-message', (e) => { if (e.level === 'error') console.log('LOI_TRANG', e.message); });

  await cho('document.documentElement.dataset.sanSang==="1"', 'giao diện sẵn sàng');
  const nhap = (i, v) => js(`{const e=document.getElementById(${JSON.stringify(i)});e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}))}`);
  const bam = (q) => js(`document.querySelector(${JSON.stringify(q)}).click()`);
  const luuRa = () => dsChuongTrinh().find((x) => x.ma === docCaiDat()).tt;
  const docCaiDat = () => JSON.parse(fs.readFileSync(path.join(process.env.XSV_DATA, 'cai-dat.json'), 'utf8')).dangMo;
  const taoCT = async (dip, donVi, so) => { await bam('#t-nha'); await nghi(250); await bam('#tao-moi'); await bam(`#dip [data-v=${dip}]`); await nhap('tao-donvi', donVi); await nhap('tao-so', String(so)); await bam('#tao-xong'); await cho(`!document.getElementById('m-in').hidden&&document.querySelector('#ve svg')&&document.getElementById('donVi').value===${JSON.stringify(donVi)}`, `tạo ${dip}`); await nghi(250); };

  // dữ liệu bản CyberLotter 2.x đặt sẵn trước khi mở: phải được chuyển sang kho mới
  if (process.env.XSV_BAN_CU) { const c = dsChuongTrinh(); dung(c.length === 1 && c[0].tt.ve.donVi === 'Trường cũ' && c[0].tt.ketQua.length === 1, 'chuyển được bộ vé của bản 2.x'); await js(`document.querySelector('.the-ct [data-v=xoa]').click()`); await cho(`document.getElementById('hop').open`, 'hỏi trước khi xóa'); await js(`document.querySelector('#hop button[value=ok]').click()`); await cho(`!document.querySelector('.the-ct')`, 'xóa chương trình'); dung(dsChuongTrinh().length === 0, 'xóa vào thùng rác của app'); }
  dung(await js(`document.querySelectorAll('#dip-nha button').length>=9&&document.getElementById('t-in').disabled`), 'lần đầu mở: chọn dịp'); await chup('0-lan-dau');

  // nhiều đơn vị, nhiều chương trình
  await taoCT('hoixuan', 'Trường Tiểu học Hoa Mai', 100);
  dung(luuRa().ve.mau === 'banhchung' && luuRa().ve.soLuong === 100, 'tạo hội xuân trường học');
  await bam('#cac-mau [data-v=oly]'); await chup('1-ve-truong');
  await taoCT('trungthu', 'Trường Tiểu học Hoa Mai', 300); await bam('#t-quay'); await nghi(1800); await chup('2-san-ngay-hoi');
  await taoCT('gayquy', 'Hội Khuyến học phường An Cựu', 200);
  // danh sách người tham gia dán từ Excel
  await taoCT('kyniem', 'Công ty Hoa Mai', 50); await bam('#t-nguoi');
  const HO = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Võ', 'Đặng', 'Hồ'], TEN = ['An', 'Bình', 'Châu', 'Dũng', 'Giang', 'Hà', 'Khánh', 'Linh', 'Minh', 'Ngọc'], BP = ['Kế toán', 'Kinh doanh', 'Kho vận', 'Kỹ thuật'];
  await nhap('ds-nguoi', `STT\tHọ và tên\tBộ phận\n${Array.from({ length: 60 }, (_, i) => `${i + 1}\t${HO[i % 8]} ${i % 2 ? 'Thị' : 'Văn'} ${TEN[(i * 7) % 10]}\t${BP[i % 4]}`).join('\n')}`);
  await bam('#nhan-ds'); await nghi(500);
  dung(luuRa().nguoi.length === 60 && luuRa().ve.soLuong === 60, 'gắn 60 người vào 60 vé'); await chup('3-nguoi-tham-gia');
  await bam('#t-in'); await nghi(400); await chup('4-ve-co-ten');
  await bam('#t-quay'); await bam('#quay'); await nghi(1700); await bam('#quay'); await cho(`document.querySelector('#doc-kq .nguoi')`, 'tên người trúng', 30000); await nghi(900); await chup('5-ten-nguoi-trung');
  { const t = luuRa(), k = t.ketQua[0], n = t.nguoi.find((x) => x[0] === k.so); dung(k.ten === `${n[1]}, ${n[2]}` && await js(`document.querySelector('#doc-kq .nguoi').textContent`) === n[1], `vé ${k.so} hiện đúng tên ${n[1]}`); }

  // tất niên công ty: chạy trọn vẹn
  await taoCT('tatnien', 'Công ty Hoa Mai', 100); await nhap('dongPhu', '2027'); await nhap('donGia', '2000'); await nhap('tuSo', '1000');
  dung(await js(`document.querySelector('#ve svg').getAttribute('aria-label')==='Vé số 1000'`), 'xem trước vé 1000');
  await bam('#t-quay'); await bam('#dan-ds'); await cho(`document.getElementById('hop').open`, 'hộp danh sách');
  await js(`document.getElementById('ds-dan').value=${JSON.stringify('01 Xe máy tay ga\n01 Tủ lạnh 4 cửa\n02 Máy giặt\n02 Máy lọc nước\n02 Điện thoại\n05 Máy lọc không khí\n05 Nồi cơm điện\n02 Loa karaoke\n02 Máy nước nóng')};document.querySelector('#hop button[value=ok]').click()`);
  await cho(`document.querySelectorAll('#bay button').length===9`, 'chín bục giải');
  await cho(`[...document.querySelectorAll('#san img')].filter(i=>i.getAttribute('src')&&!i.closest('[hidden]')).every(i=>i.complete&&i.naturalWidth)`, 'mọi hình sân khấu');
  await nghi(5200); await chup('6-bay-giai');
  await bam('#t-in'); await nghi(500); await chup('7-in-ve');
  await nghi(500);
  let tt = luuRa();
  dung(tt.ve.mau === 'nhungdo' && tt.ve.donGia === 2000 && tt.giai.length === 9 && tt.giai.at(-1).ten === 'Xe máy tay ga', 'tự lưu xuống máy');
  const hinh = ['xemay', 'tulanh', 'maygiat', 'locnuoc', 'dienthoai'].map((x) => `img/${x}.webp`);
  const pdf = await taoPdf({ loai: 've', ve: tt.ve, hinh, nguoi: [[1000, 'Nguyễn Văn An', 'Kế toán']] });
  fs.writeFileSync(path.join(thuMuc, 've.pdf'), pdf);
  dung(dem(pdf) === 20, `PDF 100 vé có 20 tờ (đếm được ${dem(pdf)}, ${(pdf.length / 1e6).toFixed(1)} MB)`);

  // ảnh riêng: nền công ty cho sân khấu và vé, ảnh giải nền trắng được tách nền
  const anhThu = await js(`(async()=>{const c=document.createElement('canvas');c.width=1600;c.height=900;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,1600,900);g.addColorStop(0,'#04364a');g.addColorStop(1,'#0c8a7a');x.fillStyle=g;x.fillRect(0,0,1600,900);x.fillStyle='rgba(255,255,255,.10)';for(let i=0;i<14;i++){x.beginPath();x.arc(120*i,860-(i%5)*130,150,0,7);x.fill()}
    const d=document.createElement('canvas');d.width=600;d.height=600;const y=d.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,600,600);y.fillStyle='#1d6fd1';y.beginPath();y.arc(300,300,180,0,7);y.fill();return [c.toDataURL('image/jpeg',.9),d.toDataURL('image/png')]})()`);
  const tep = (u, loai) => `(()=>{const b=atob(${JSON.stringify(u.split(',')[1])}),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);const d=new DataTransfer();d.items.add(new File([a],'x',{type:${JSON.stringify(loai)}}));return d})()`;
  await bam('#t-quay');
  await js(`document.querySelector('#ds-giai .hinh').click()`); await cho(`document.getElementById('hop-anh').open`, 'hộp ảnh'); await nghi(500); await chup('8-chon-anh');
  await js(`document.getElementById('hop-anh').dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:${tep(anhThu[1], 'image/png')}}))`);
  await cho(`document.getElementById('ha-bao').textContent.startsWith('Đã tách nền')`, 'tách nền ảnh giải');
  dung(luuRa().giai[0].anh.startsWith('anh:'), 'ảnh giải lưu vào kho');
  if (process.env.XSV_MANG) { // chỉ chạy trên GitHub, nơi có mạng ngoài
    const r = await timAnh('Honda motor scooter'); console.log('OK tìm ảnh mạng:', r.anh.length, 'ảnh', r.loi ? '(LỖI)' : '');
    if (r.anh.length) { const u = await taiAnh(r.anh[0].to); console.log('OK tải ảnh mạng:', u.slice(0, 22), Math.round(u.length / 1365), 'KB,', r.anh[0].nguon); await nhap('ha-tu', 'Honda motor scooter'); await js(`document.querySelector('#ha-tim button').click()`); await cho(`[...document.querySelectorAll('#ha-kq img')].filter(i=>i.naturalWidth).length>=6`, 'lưới ảnh mạng', 45000); await js(`document.getElementById('ha-kq').scrollIntoView()`); await chup('9-tim-anh'); }
  }
  await bam('#ha-san [data-k=noicom]'); await bam('#ha-xong'); // trả lại hình có sẵn để ảnh chụp giới thiệu cho đẹp
  await js(`document.getElementById('san').dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:${tep(anhThu[0], 'image/jpeg')}}))`);
  await cho(`document.getElementById('san').classList.contains('rieng')&&document.getElementById('phong-anh').naturalWidth===1600`, 'nền công ty'); await nghi(700); await chup('10-nen-rieng');
  await bam('#t-in'); await js(`document.querySelector('.than').dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:${tep(anhThu[0], 'image/jpeg')}}))`);
  await cho(`document.querySelector('#cac-mau [data-v=anhcongty]').getAttribute('aria-checked')==='true'`, 'vé nền công ty'); await nghi(700); await chup('11-ve-nen-rieng');
  // lưu ra tệp rồi mở lại: ảnh đi kèm
  tt = luuRa(); const goi = path.join(thuMuc, 'thu.xosovui'); fs.writeFileSync(goi, kemAnh(tt));
  const lai = docBoVe(goi); dung(Object.keys(JSON.parse(fs.readFileSync(goi, 'utf8')).anh).length === 1 && lai.tt.ve.anhNen === tt.ve.anhNen && !lai.tt.anh, 'tệp bộ vé mang theo ảnh');
  await js(`document.querySelector('#cac-mau [data-v=nhungdo]').click()`);

  await bam('#t-quay'); await bam('#nen-chon [data-v=do]'); await nhap('chuaBan', '1090-1099');
  await bam('#ve-bay'); await nghi(1700); await chup('12-truoc-khi-quay');
  const quayXong = () => cho(`document.getElementById('doc-kq').textContent.startsWith('Vé số')&&!document.getElementById('khung-so').classList.contains('chay')`, 'bánh số dừng');
  for (let i = 0; i < 3; i++) { // ba lượt của cùng một giải
    await bam('#quay');
    if (i === 0) { await nghi(1500); await chup('13-dang-quay'); } else await nghi(400);
    await quayXong();
    const sau = luuRa().ketQua;
    const hien = await js(`[...document.querySelectorAll('#so-quay>div')].map(d=>{const r=d.getBoundingClientRect();return [...d.querySelectorAll('b')].find(b=>Math.abs(b.getBoundingClientRect().top-r.top)<2)?.textContent}).join('')`);
    dung(sau.length === i + 1 && hien === String(sau[i].so) && sau[i].so < 1090, `lượt ${i + 1}: bánh số dừng đúng ${hien}`);
  }
  await nghi(700); await chup('14-trung-giai');
  await js(`document.querySelector('#bang button').click()`); await nghi(300);
  await js(`document.getElementById('hop').close('vang')`);
  await nghi(300);
  dung(luuRa().ketQua.filter((k) => k.vang).length === 1, 'báo vắng mặt');
  // quay hết các giải còn lại, qua cả bước giới thiệu giải kế
  for (let i = 0; i < 80 && !(await js(`document.getElementById('quay').hidden`)); i++) {
    await bam('#quay'); await nghi(60);
    await cho(`!document.getElementById('quay').disabled||document.getElementById('quay').hidden`, 'xong lượt');
  }
  await nghi(1500); await chup('15-giai-cuoi');
  await bam('#ve-bay'); await nghi(1700); await chup('16-da-co-chu');
  const het = luuRa();
  dung(het.ketQua.filter((k) => !k.vang).length === 22 && new Set(het.ketQua.map((k) => k.so)).size === het.ketQua.length, 'quay đủ 22 suất, không số nào ra hai lần');
  const bb = await taoPdf({ loai: 'bienban', tt: het });
  fs.writeFileSync(path.join(thuMuc, 'bien-ban.pdf'), bb);
  dung(dem(bb) >= 1 && dem(bb) <= 2, `biên bản ${dem(bb)} trang`);
  // trang Chương trình: đủ các chương trình, lọc theo đơn vị, nhân bản bỏ kết quả
  await bam('#t-nha'); await cho(`document.querySelectorAll('.the-ct').length===5`, 'năm chương trình'); await nghi(500); await chup('17-chuong-trinh');
  await js(`[...document.querySelectorAll('[data-dv]')].find(b=>b.dataset.dv==='Công ty Hoa Mai').click()`); await cho(`document.querySelectorAll('.the-ct').length===2`, 'lọc theo đơn vị');
  await js(`document.querySelector('.the-ct.dang [data-v=nhanban]').click()`); await cho(`!document.getElementById('m-in').hidden`, 'nhân bản'); await nghi(600);
  dung(luuRa().ketQua.length === 0 && luuRa().giai.length === 9 && dsChuongTrinh().length === 6, 'nhân bản giữ giải, bỏ kết quả');
  await bam('#gioi-thieu'); await cho(`document.getElementById('hop').open&&document.querySelector('.qr img').naturalWidth>0`, 'mã QR chia sẻ'); await chup('18-chia-se');
  console.log('SMOKE_OK', process.platform, process.versions.electron);
};
