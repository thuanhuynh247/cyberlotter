// Kiểm thử một chương trình 5.000 người: tạo, dán danh sách, in theo tập, chơi hết ba chặng, quay đại trà, báo vắng, in danh sách phát quà.
const fs = require('node:fs');
const path = require('node:path');
const { app } = require('electron');
const { taoXlsx } = require('./xlsx.cjs');
module.exports = async ({ chinh, taoPdf, luuCacTap, thuMuc }, { js, cho, nghi, chup, dem, dung, nhap, bam, luuRa }) => {
  const N = 5000, nhe = (b) => chinh.webContents.debugger.sendCommand('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: b ? 'reduce' : 'no-preference' }] });
  const ram = () => Math.round(app.getAppMetrics().reduce((t, m) => t + m.memory.workingSetSize, 0) / 1024);
  await bam('#t-nha'); await nghi(250); await bam('#tao-bingo'); await bam('#dip [data-v=tatnien]'); await nhap('tao-donvi', 'Nhà máy Hoa Mai'); await nhap('tao-so', String(N)); await bam('#tao-xong');
  await cho(`document.body.dataset.choi==='bingo'&&!document.getElementById('m-in').hidden&&document.getElementById('donVi').value==='Nhà máy Hoa Mai'&&document.querySelector('#bg-the svg')`, 'tạo 5.000 thẻ'); await nghi(700);
  let b = luuRa(); dung(b.bingo.luat === 'chang' && b.ve.soLuong === N && b.giai.every((g) => [0, 1, 2, 3].includes(g.chang)) && b.giai[0].chang === 0 && b.giai.at(-1).chang === 3, 'đông người: tự chọn Ba chặng, quà đã chia chặng');
  await bam('#t-nguoi'); const t0 = Date.now(), HO = ['Nguyễn Văn', 'Trần Thị', 'Lê Hữu', 'Phạm Ngọc', 'Hoàng Thị', 'Võ Minh', 'Đặng Thu', 'Hồ Quốc'], TEN = ['An', 'Bình', 'Châu', 'Dũng', 'Giang', 'Hà', 'Khánh', 'Linh', 'Minh', 'Ngọc', 'Phúc'];
  await nhap('ds-nguoi', Array.from({ length: N }, (_, i) => `${HO[i % 8]} ${TEN[(i * 7) % 11]}\tXưởng ${1 + Math.floor(i / 625)}`).join('\n')); await bam('#nhan-ds'); await cho(`document.querySelectorAll('#hang-nguoi tr').length===300`, 'dán 5.000 tên'); dung(luuRa().nguoi.length === N || (await nghi(600), luuRa().nguoi.length === N), `dán 5.000 tên (${Date.now() - t0} ms)`);
  await bam('#t-in'); await nghi(700); await chup('40-in-5000');
  dung(/16 tập.*theo bộ phận/.test(await js(`document.getElementById('bg-tomtat').textContent`)), 'báo trước số tập PDF, chia theo xưởng');
  await bam('#bg-in'); await cho(`document.getElementById('hop').open`, 'hỏi in tập nào'); dung(await js(`document.querySelectorAll('#chon-tap option').length`) === 16, 'in ra giấy thì chọn từng tập'); await js(`document.getElementById('hop').close('')`);
  { const v = luuRa().ve, d = path.join(thuMuc, 'tap-ve'); await luuCacTap({ loai: 've', ve: { ...v, mau: 'codien' }, hinh: [], nguoi: luuRa().nguoi, tap: [{ tu: 1, sl: 10, tep: 'Tập 01 vé' }, { tu: 4991, sl: 10, tep: 'Tập 02 vé' }] }, d); dung(fs.readdirSync(d).every((f) => dem(fs.readFileSync(path.join(d, f))) === 2), 'vé số cũng in được theo tập'); }
  // in đủ bộ thẻ theo tập
  b = luuRa(); const mo = await js(`Promise.all([import('app://cyberlotter/js/core.js')]).then(([C])=>C.chiaTap(${JSON.stringify(b.ve)},${b.bingo.moiTo},${JSON.stringify(b.nguoi)}).map((q,i)=>({...q,van:1,tep:C.tenTap(${JSON.stringify(b.ve)},q,i,'thẻ')})))`);
  const kho = path.join(thuMuc, 'tap-the'); let dinh = 0; const dh = setInterval(() => { dinh = Math.max(dinh, ram()); }, 250), t1 = Date.now(); await luuCacTap({ loai: 'the', tt: { ve: b.ve, bingo: b.bingo, nguoi: b.nguoi, inTen: true }, van: [1], ngang: false, tap: mo }, kho); clearInterval(dh);
  const tep = fs.readdirSync(kho).sort(), to = tep.reduce((t, f) => t + dem(fs.readFileSync(path.join(kho, f))), 0), mb = tep.reduce((t, f) => t + fs.statSync(path.join(kho, f)).size, 0) / 1e6;
  dung(tep.length === 16 && to === mo.reduce((t, q) => t + q.to, 0) && to >= N / 4, `5.000 thẻ in đủ ${to} tờ trong ${tep.length} tập, ${((Date.now() - t1) / 1000).toFixed(0)} giây, ${mb.toFixed(0)} MB, bộ nhớ cao nhất ${dinh} MB (${tep[1]})`);
  for (const f of tep.slice(2)) fs.unlinkSync(path.join(kho, f));

  await bam('#t-quay'); await nghi(1500); await chup('41-bay-qua-5000'); dung((await js(`document.getElementById('bg-uoc').textContent`)).includes('Kín thẻ'), 'ước lượng ba chặng'); dung(await js(`document.querySelectorAll('#ds-giai select.chang').length`) === b.giai.length, 'chọn chặng cho từng món quà');
  await bam('#ve-bay'); await cho(`document.querySelector('#bg-long').width>300`, 'lồng quay'); await nghi(900); await chup('42-ba-chang');
  chinh.webContents.debugger.attach('1.3');
  const chu = (i) => js(`document.getElementById('${i}').textContent`), moBang = () => js(`!document.getElementById('bg-trung').hidden`);
  chinh.webContents.send('toan-man-hinh', true); // chụp như lúc đang chiếu lên màn lớn
  let hoaXong = false, dau = [false, false, false, false], thu = 0; await nhe(true);
  const goi = async () => { const n = luuRa().bingo.ra.length; await bam('#bg-goi'); await cho(`document.querySelectorAll('#bg-bangso b.co').length===${n + 1}`, `số ${n + 1}`); };
  const dongBang = async (ten) => { await cho(`!document.getElementById('bt-tiep').disabled`, 'công bố xong'); if (ten) await chup(ten); for (let i = 0; i < 30 && await moBang(); i++) { await bam('#bt-tiep'); await nghi(30); await cho(`document.getElementById('bt-tiep').disabled===false||document.getElementById('bg-trung').hidden`, 'lật trang'); } };
  while (luuRa().bingo.dang < 4 && thu++ < 75) {
    const k0 = luuRa().bingo; await goi(); await cho(`!document.getElementById('bg-trung').hidden||!document.getElementById('bg-goi').disabled||${JSON.stringify(k0.dang)}===4`, 'sau khi gọi'); const k = luuRa().bingo;
    if (k.trao.length > k0.trao.length) {
      const moi = k.trao.slice(k0.trao.length), c = moi[0].chang; await cho(`!document.getElementById('bg-trung').hidden`, 'bảng người trúng');
      if (!(await js(`[...document.querySelectorAll('#bt-luoi .trung')].map(e=>+e.dataset.so).sort((a,b)=>a-b).join()`) === moi.map((x) => x.so).sort((x, y) => x - y).slice(0, 40).join()) && moi.length <= 40) throw new Error('bảng trên sân khấu khác với kết quả đã ghi');
      const hoa = k.hoa.length > k0.hoa.length; await dongBang(!dau[c] ? `43-trung-chang-${c}` : hoa && !hoaXong ? '44-boc-tham' : ''); dau[c] = true; if (hoa) hoaXong = true;
      if (k0.dang === 1 && k.dang === 2) { // vừa xong chặng một: tra thẻ, báo vắng người cuối
        const x = moi.at(-1); await bam('#bg-kiem'); await nhap('bk-so', String(x.so)); await js(`document.getElementById('bk-tim').requestSubmit()`); await nghi(200); dung(await js(`document.querySelector('.bk-kq').textContent`) === 'Đã trúng', `tra thẻ ${x.so}`); await chup('45-tra-the'); await bam('#bk-dong'); await nghi(200);
        await bam('#bg-ds'); await cho(`document.getElementById('hop-ds').open`, 'danh sách trúng'); await js(`document.querySelector('#ds-hang button[data-i="${k.trao.length - 1}"]').click()`); await cho(`document.getElementById('hop').open`, 'hỏi vắng mặt'); await js(`document.querySelector('#hop button[value=ok]').click()`); await nghi(500);
        const s = luuRa().bingo, thay = s.trao.length > k.trao.length; dung(s.trao[k.trao.length - 1].vang === true && (thay ? s.dang === 2 : s.dang === 1), `báo vắng thẻ ${x.so}: ${thay ? `thẻ ${s.trao.at(-1).so} nhận thay` : 'suất chờ người đủ kế tiếp'}`); if (thay) await dongBang('46-nhan-thay'); else await js(`document.getElementById('hop-ds').close()`); await nghi(200);
      }
      if (k0.dang === 2 && k.dang === 3) { // giữa chặng hai và ba: quay đại trà, có hiệu ứng
        await nhe(false); await bam('#bg-dt'); await cho(`document.getElementById('hop-dt').open`, 'hộp quay đại trà'); await chup('47-hop-dai-tra'); const cu = luuRa().bingo.trao.length; await bam('#dt-quay'); await nghi(900); await chup('48-dang-quay-dai-tra'); await cho(`!document.getElementById('bt-tiep').disabled&&!document.getElementById('bg-trung').hidden`, 'quay đại trà'); await chup('49-dai-tra'); const s = luuRa().bingo.trao, dt = s.slice(cu);
        dung(dt.length >= 200 && new Set(s.filter((q) => !q.vang).map((q) => q.so)).size === s.filter((q) => !q.vang).length, `quay đại trà một lần ${dt.length} thẻ, không trùng ai`); await nhe(true); await dongBang();
      }
    }
  }
  chinh.webContents.send('toan-man-hinh', false); await nghi(400); b = luuRa(); const tr = b.bingo.trao.filter((x) => !x.vang), sch = tr.filter((x) => x.chang);
  dung(b.bingo.dang === 4 && sch.length === b.giai.filter((g) => g.chang).reduce((t, g) => t + g.soLuong, 0) && new Set(sch.map((x) => x.so)).size === sch.length, `chơi hết ba chặng ở số thứ ${b.bingo.ra.length}: ${sch.length} thẻ trúng trên sân khấu, ${b.bingo.hoa.length} lần bốc thăm vì hòa`); await chup('50-xong');
  await bam('#bg-ds'); await nghi(300); await chup('51-danh-sach-trung'); await js(`document.getElementById('hop-ds').close()`);
  for (const [loai, ten] of [['phatqua', 'danh-sach-phat-qua'], ['bienban', 'bien-ban-ba-chang'], ['kichban', 'kich-ban-ba-chang']]) { const p = await taoPdf({ loai, tt: b }); fs.writeFileSync(path.join(thuMuc, `${ten}.pdf`), p); const n = dem(p); dung(loai === 'kichban' ? n === 1 : loai === 'phatqua' ? n >= 9 : n >= 2, `${ten} ${n} trang`); }
  fs.writeFileSync(path.join(thuMuc, 'danh-sach-trung.xlsx'), taoXlsx([['Số thẻ', 'Họ tên', 'Phần quà'], ...tr.map((x) => [String(x.so).padStart(4, '0'), x.ten, x.giaiId])]));
  await nhe(false); chinh.webContents.debugger.detach();
};
