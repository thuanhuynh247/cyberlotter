// Kiểm thử khói trên bản đã đóng gói: mở app, nhập liệu, in PDF, quay số, chụp màn hình.
const fs = require('node:fs');
const path = require('node:path');
module.exports = async ({ chinh, taoPdf, luuCacTap, thuMuc, dsChuongTrinh, kemAnh, docBoVe, timAnh, taiAnh }) => {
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
  { const t = await js(`(()=>{const m=new Map(),r=new Set();for(const e of document.querySelectorAll('[id]')){const g=e.closest('svg')||e;if(m.has(e.id)&&m.get(e.id)!==g)r.add(e.id);m.set(e.id,g)}return [...r].join(' ')})()`); dung(!t, `không mã hình nào trùng nhau giữa các vé ${t}`); }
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
  await bam('#t-in'); await js(`document.getElementById('than-ve').dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:${tep(anhThu[0], 'image/jpeg')}}))`);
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
  await js(`document.getElementById('hop').close()`);

  // ---------- Bingo kiểu Nhật: tạo, in thẻ, gọi số tới khi có người trúng, kiểm thẻ, trao quà ----------
  await bam('#t-nha'); await nghi(250); await bam('#tao-bingo'); await bam('#dip [data-v=tatnien]'); await nhap('tao-donvi', 'Công ty Hoa Mai'); await nhap('tao-so', '60'); await nghi(300); await chup('19-tao-bingo');
  await bam('#tao-xong'); await cho(`document.body.dataset.choi==='bingo'&&!document.getElementById('m-in').hidden&&document.querySelector('#bg-the svg')`, 'tạo Bingo'); await nghi(400);
  dung(luuRa().choi === 'bingo' && luuRa().ve.tuSo === 1 && luuRa().ve.soLuong === 60 && luuRa().san.nen === 'nhat', 'chương trình Bingo 60 thẻ');
  await bam('#t-nguoi'); await nhap('ds-nguoi', Array.from({ length: 60 }, (_, i) => `${HO[i % 8]} ${i % 2 ? 'Thị' : 'Văn'} ${TEN[(i * 7) % 10]}\t${BP[i % 4]}`).join('\n')); await bam('#nhan-ds'); await nghi(400); await bam('#t-in'); await nghi(500); await chup('20-in-the');
  dung(await js(`document.querySelectorAll('#bg-mau button').length===5&&document.querySelector('#bg-the svg').getAttribute('aria-label')==='Thẻ số 001'`), 'năm mẫu thẻ, xem trước thẻ 001');
  let b = luuRa(); const inThe = (them, van = [1]) => taoPdf({ loai: 'the', tt: { ...b, bingo: { ...b.bingo, ...them } }, van });
  { const p4 = await inThe({}), p6 = await inThe({ moiTo: 6, mau: 'mattroi', soVan: 2 }, [1, 2]), p2 = await inThe({ moiTo: 2, mau: 'anhdao' }); fs.writeFileSync(path.join(thuMuc, 'the-bingo.pdf'), p4); fs.writeFileSync(path.join(thuMuc, 'the-bingo-6.pdf'), p6); fs.writeFileSync(path.join(thuMuc, 'the-bingo-2.pdf'), p2); dung(dem(p4) === 15 && dem(p6) === 20 && dem(p2) === 30, `PDF 60 thẻ: ${dem(p4)} tờ loại 4, ${dem(p6)} tờ loại 6 hai ván, ${dem(p2)} tờ loại 2 (${(p4.length / 1e6).toFixed(1)} MB)`); }
  await bam('#t-quay'); await nghi(2600); await chup('21-bay-qua');
  await bam('#ve-bay'); await cho(`document.querySelector('#bg-long').width>300`, 'nạp lồng quay'); await nghi(1500); await chup('22-truoc-khi-goi');
  dung(await js(`document.querySelectorAll('#bg-bangso b').length===75`), 'bảng 75 số');
  const goiSo = async (giua) => { const n = luuRa().bingo.ra.length; await bam('#bg-goi'); if (giua) { await nghi(1000); await chup(giua); } await cho(`document.querySelectorAll('#bg-bangso b.co').length===${n + 1}`, 'bóng ra'); const so = luuRa().bingo.ra.at(-1).so, hien = +(await js(`document.querySelector('#bg-giua .bi b').textContent`)); if (hien !== so) throw new Error(`Bóng hiện ${hien}, máy ghi ${so}`); };
  const dem2 = (i) => js(`+document.getElementById(${JSON.stringify(i)}).textContent`);
  let daReach = false, luot = 0;
  while (!(await dem2('bg-nb')) && luot < 75) { await goiSo(luot === 0 ? '23-dang-quay-long' : ''); luot++; if (luot === 5) { await nghi(500); await chup('24-dang-choi'); } if (!daReach && await dem2('bg-nr')) { daReach = true; await nghi(500); await chup('25-reach'); } }
  await nghi(700); await chup('26-bingo'); dung(daReach && luot > 3, `Reach trước, Bingo đầu tiên ở số thứ ${luot}`);
  b = luuRa(); const soat = () => js(`import('app://cyberlotter/js/bingo.js').then(async(B)=>{const C=await import('app://cyberlotter/js/core.js');return B.soat(C.lamSach(${JSON.stringify(luuRa())}))})`);
  let s = await soat(); dung(s.bingo.length === await dem2('bg-nb') && s.reach.length === await dem2('bg-nr'), `số đếm trên sân khấu khớp: ${s.reach.length} Reach, ${s.bingo.length} Bingo`);
  await nghi(2600); await bam('#bg-kiem'); await cho(`document.getElementById('hop-bg').open`, 'hộp kiểm thẻ');
  const kiem = async (n) => { await nhap('bk-so', String(n)); await js(`document.getElementById('bk-tim').requestSubmit()`); await nghi(250); return js(`document.querySelector('.bk-kq').textContent`); };
  dung(await kiem(s.reach[0] || Array.from({ length: 60 }, (_, i) => i + 1).find((i) => !s.bingo.includes(i))) === 'Chưa Bingo', 'thẻ chưa đủ hàng báo chưa Bingo'); await chup('27-chua-bingo'); dung(await kiem(999) === 'Không có thẻ này', 'thẻ lạ');
  dung(await kiem(s.bingo[0]) === 'Đúng Bingo', 'thẻ trúng báo đúng Bingo'); await chup('28-dung-bingo');
  dung(await js(`document.querySelector('#bk-qua [aria-pressed=true]').textContent.startsWith('Xe máy')`), 'người đầu tiên nhận món lớn nhất'); await bam('#bk-trao'); await nghi(1300); await chup('29-trao-qua');
  dung(luuRa().bingo.trao.length === 1 && luuRa().bingo.trao[0].so === s.bingo[0] && luuRa().bingo.trao[0].ten.length > 5, `trao cho ${luuRa().bingo.trao[0].ten}`);
  await bam('#bg-cach [data-v=boc]'); // chuyển sang bốc thăm, chơi tiếp tới người kế
  while (!(await dem2('bg-nb')) && luot < 75) { await goiSo(); luot++; }
  await nghi(3300); s = await soat(); await bam('#bg-kiem'); dung(await kiem(s.bingo[0]) === 'Đúng Bingo', 'người trúng kế tiếp'); await bam('#bk-boc'); await cho(`document.getElementById('bk-boc').hidden&&!document.getElementById('bk-trao').disabled`, 'bốc thăm quà'); await chup('30-boc-tham'); await bam('#bk-trao'); await nghi(500);
  dung(luuRa().bingo.trao.length === 2, 'trao phần thứ hai');
  { const t = luuRa(), p = await taoPdf({ loai: 'bienban', tt: t }), k = await taoPdf({ loai: 'kichban', tt: t }); fs.writeFileSync(path.join(thuMuc, 'bien-ban-bingo.pdf'), p); fs.writeFileSync(path.join(thuMuc, 'kich-ban.pdf'), k); dung(dem(p) === 1 && dem(k) === 1, 'biên bản và kịch bản mỗi thứ một trang'); }
  await bam('#bg-vanmoi'); await cho(`document.getElementById('hop').open`, 'hỏi sang ván'); await js(`document.querySelector('#hop button[value=ok]').click()`); await nghi(500);
  dung(luuRa().bingo.van === 2 && luuRa().bingo.ra.length === 0 && luuRa().bingo.trao.length === 2 && await js(`document.querySelectorAll('#bg-bangso b.co').length===0`), 'sang ván 2, giữ quà đã trao');
  await bam('#t-nha'); await nghi(500); await js(`document.querySelector('[data-dv=""]')?.click()`); await cho(`document.querySelectorAll('.the-ct').length===7`, 'bảy chương trình'); await nghi(400); await chup('31-chuong-trinh');
  // chương trình quay số vẫn mở đúng màn quay số sau khi vừa chơi Bingo
  await js(`document.querySelectorAll('.the-ct')[1].querySelector('.mo').click()`); await cho(`document.body.dataset.choi==='quay'`, 'quay lại chương trình quay số'); dung(await js(`document.getElementById('t-in').textContent==='In vé'&&document.querySelector('#ve svg')!==null`), 'giao diện trả về quay số');
  await bam('#cachchoi [data-v=bingo]'); await cho(`document.body.dataset.choi==='bingo'`, 'đổi cách chơi'); await nghi(1200); { const t = luuRa(); dung(t.ketQua.length || (t.choi === 'bingo' && t.ve.tuSo === 1), `đổi quay số sang Bingo ngay trong trang In vé (${t.choi}, từ số ${t.ve.tuSo}, ${t.ketQua.length} kết quả)`); }
  { const t = Date.now(), lon = luuRa(); lon.choi = 'bingo'; lon.ve.soLuong = 1000; const p = await taoPdf({ loai: 'the', tt: lon, van: [1] }); dung(dem(p) === 250, `PDF 1000 thẻ có 250 tờ, dựng trong ${((Date.now() - t) / 1000).toFixed(1)} giây, ${(p.length / 1e6).toFixed(1)} MB`); }
  await require('./smoke5000.cjs')({ chinh, taoPdf, luuCacTap, thuMuc }, { js, cho, nghi, chup, dem, dung, nhap, bam, luuRa });
  console.log('SMOKE_OK', process.platform, process.versions.electron);
};
