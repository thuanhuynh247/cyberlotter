// Các dịp hay tổ chức: chọn một dịp là có sẵn mẫu vé, sân khấu và cơ cấu giải để sửa tiếp.
import * as C from './core.js';
import { docDanhSach, xepThuTuQuay } from './giai.js';
import { DONG } from './bingo.js';
import { xepChang } from './bachang.js';

const nam = () => C.namTet();
export const DIP = [
  { id: 'hoixuan', ten: 'Hội xuân trường học', loai: 'truong', ve: () => ({ noiDung: 'Xổ số vui xuân', dongPhu: `${C.canChi(nam())} ${nam()}`, donGia: 5000, mau: 'banhchung' }), san: 'do', giai: '01 Xe đạp\n02 Cặp sách\n03 Gấu bông\n05 Bộ bút màu\n10 Bộ truyện thiếu nhi' },
  { id: 'tatnien', ten: 'Tất niên công ty', loai: 'congty', ve: () => ({ noiDung: 'Quà tất niên', dongPhu: String(nam()), donGia: 0, mau: 'nhungdo' }), san: 'do', giai: '01 Xe máy\n01 Tủ lạnh\n02 Máy giặt\n03 Điện thoại\n05 Nồi chiên không dầu\n10 Bao lì xì' },
  { id: 'trungthu', ten: 'Đêm hội trăng rằm', loai: 'truong', ve: () => ({ noiDung: 'Đêm hội trăng rằm', dongPhu: `Trung thu ${new Date().getMonth() > 8 ? new Date().getFullYear() + 1 : new Date().getFullYear()}`, donGia: 5000, mau: 'trungthu' }), san: 'hoi', giai: '01 Xe đạp\n03 Gấu bông\n05 Quả bóng đá\n10 Bộ bút màu' },
  { id: 'gayquy', ten: 'Gây quỹ, phiên chợ', loai: 'hoi', ve: () => ({ noiDung: 'Phiên chợ gây quỹ', dongPhu: 'Chung tay giúp bạn đến trường', donGia: 10000, mau: 'hoicho' }), san: 'hoi', giai: '01 Tivi\n02 Quạt đứng\n05 Nồi cơm điện\n10 Phần quà' },
  { id: 'kyniem', ten: 'Kỷ niệm thành lập', loai: 'congty', ve: () => ({ noiDung: 'Tri ân kỷ niệm thành lập', dongPhu: '', donGia: 0, mau: 'xanhdem' }), san: 'xanh', giai: '01 Chỉ vàng 9999\n02 Laptop\n03 Đồng hồ thông minh\n05 Loa karaoke\n10 Bao lì xì' },
  { id: 'khaitruong', ten: 'Khai giảng, tổng kết', loai: 'truong', ve: () => ({ noiDung: 'Vui ngày tới trường', dongPhu: '', donGia: 0, mau: 'oly' }), san: 'hoi', giai: '01 Xe đạp\n03 Cặp sách\n05 Bộ bút màu\n10 Tập vở' },
  { id: 'thieunhi', ten: 'Quốc tế thiếu nhi', loai: 'truong', ve: () => ({ noiDung: 'Vui hội thiếu nhi', dongPhu: 'Ngày 1 tháng 6', donGia: 5000, mau: 'canhdieu' }), san: 'hoi', giai: '01 Xe đạp\n03 Gấu bông\n05 Quả bóng đá\n10 Bộ truyện' },
  { id: 'noel', ten: 'Giáng sinh', loai: '', ve: () => ({ noiDung: 'Vui đón Giáng sinh', dongPhu: String(new Date().getFullYear()), donGia: 0, mau: 'noel' }), san: 'do', giai: '01 Gấu bông\n03 Đồng hồ\n10 Hộp quà' },
  { id: 'trong', ten: 'Tự thiết kế', loai: '', ve: () => ({ noiDung: 'Quay số trúng thưởng', dongPhu: '', donGia: 0, mau: 'codien' }), san: 'do', giai: 'Giải Nhất: 01 Phần quà\nGiải Nhì: 02 Phần quà\nGiải Ba: 03 Phần quà\nGiải Khuyến khích: 05 Phần quà' },
];
const THE = { hoixuan: 'vuixuan', tatnien: 'vuixuan', trungthu: 'songcham', kyniem: 'songcham', khaitruong: 'anhdao', thieunhi: 'anhdao' }; // mẫu thẻ Bingo hợp với từng dịp
export function taoTuDip(id, donVi = '', soLuong = 100, cu = null, choi = 'quay') {
  const d = DIP.find((x) => x.id === id) || DIP.at(-1), tt = C.trangThaiMoi();
  Object.assign(tt.ve, d.ve(), { donVi, loai: d.loai, soLuong });
  tt.san.nen = d.san;
  tt.giai = xepThuTuQuay(docDanhSach(d.giai)).map((g, i) => ({ id: `d${i}`, anh: '', nguon: '', ...g }));
  if (choi === 'bingo') {
    tt.choi = 'bingo'; tt.san.nen = 'nhat'; tt.bingo.mau = THE[d.id] || 'mattroi';
    Object.assign(tt.ve, { tuSo: 1, donGia: 0, noiDung: { hoixuan: 'Bingo vui xuân', tatnien: 'Bingo tất niên', trong: 'Bingo trúng thưởng' }[d.id] || tt.ve.noiDung });
    if (soLuong >= DONG) { tt.bingo.luat = 'chang'; tt.giai.unshift({ id: 'daitra', ten: 'Quà may mắn', hienVat: '', soLuong: Math.round(soLuong * .004) * 10, anh: 'san:hopqua', nguon: '' }); xepChang(tt.giai); tt.giai[0].chang = 0; } // đông người: ba chặng, thêm một món quay đại trà
  }
  if (cu) { // đơn vị đã từng làm: lấy lại logo và ảnh nền
    const { logo, anhNen, anhTiLe, anhY, toi, anChu, moiTo, cuong, dongTen, loai } = cu.ve;
    Object.assign(tt.ve, { logo, anhNen, anhTiLe, anhY, toi, anChu, moiTo, cuong, dongTen, loai: d.loai || loai });
    tt.san.anhNen = cu.san.anhNen; tt.san.toi = cu.san.toi; tt.san.ghiCong = cu.san.ghiCong;
  }
  return tt;
}
export const LOAI = { truong: 'Trường học', congty: 'Công ty', hoi: 'Hội đoàn' };
