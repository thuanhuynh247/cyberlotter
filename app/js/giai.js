// Nhận diện phần thưởng từ chữ: đọc danh sách dán vào, đoán hình minh hoạ, gợi ý từ khoá tìm ảnh.

export const HINH = {
  xemay: 'Xe máy', xedap: 'Xe đạp', tivi: 'Tivi', tulanh: 'Tủ lạnh', maygiat: 'Máy giặt', dieuhoa: 'Điều hòa',
  dienthoai: 'Điện thoại', laptop: 'Laptop', loakeo: 'Loa karaoke', locnuoc: 'Máy lọc nước', lockhi: 'Máy lọc không khí', nuocnong: 'Máy nước nóng',
  noicom: 'Nồi cơm điện', noichien: 'Nồi chiên', quat: 'Quạt', dongho: 'Đồng hồ', gaubong: 'Gấu bông', capsach: 'Cặp sách', sach: 'Sách, vở', butmau: 'Bút màu', bongda: 'Quả bóng', vang: 'Vàng', lixi: 'Lì xì', hopqua: 'Hộp quà',
};
const TIENG_ANH = {
  xemay: 'motor scooter', xedap: 'bicycle', tivi: 'television set', tulanh: 'refrigerator', maygiat: 'washing machine', dieuhoa: 'air conditioner', dienthoai: 'smartphone', laptop: 'laptop',
  loakeo: 'loudspeaker', locnuoc: 'water purifier', lockhi: 'air purifier', nuocnong: 'water heater', noicom: 'rice cooker', noichien: 'air fryer', quat: 'electric fan', dongho: 'smartwatch', gaubong: 'teddy bear', capsach: 'school backpack', sach: 'books', butmau: 'colored pencils', bongda: 'soccer ball', vang: 'gold bar', lixi: 'red envelope', hopqua: 'gift box',
};

export const boDau = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim();

// Thứ tự quan trọng: cụm cụ thể đứng trước (máy lạnh, máy lọc nước) rồi mới tới tên hãng
const LUAT = [
  ['nuocnong', /nuoc nong|binh nong lanh|nong lanh/], ['locnuoc', /loc nuoc|cay nuoc/], ['lockhi', /loc (khong )?khi/], ['maygiat', /may giat|may say/], ['tulanh', /tu (lanh|dong|mat)/], ['dieuhoa', /dieu hoa|may lanh/],
  ['noichien', /noi chien|lo vi song|lo nuong/], ['noicom', /noi com|noi ap suat|bep (dien|tu)|noi dien/], ['loakeo', /\bloa\b|karaoke|am ?ly|dan am thanh/], ['tivi', /ti ?vi|\btv\b/], ['laptop', /laptop|macbook|may tinh/],
  ['dienthoai', /iphone|dien thoai|smartphone|galaxy|oppo|xiaomi|redmi|vivo\b/], ['quat', /\bquat\b/], ['gaubong', /gau bong|thu (nhoi )?bong|bup be|do choi/], ['capsach', /cap (sach|tap|hoc)|ba ?lo\b|tui xach/], ['butmau', /but (mau|chi|sap)|hop mau|mau (nuoc|sap|ve)|hop but/], ['sach', /\b(sach|truyen|tap vo|quyen vo|vo viet|vo o ly|tu dien)\b|^vo\b/], ['bongda', /(qua|trai) bong|bong (da|ro|chuyen)/], ['dongho', /dong ho|smart ?watch/], ['xedap', /xe dap/],
  ['xemay', /xe (may|ga|so|dien|tay ga)|air ?blade|vision|exciter|sirius|vario|vespa|lead\b|wave|winner|janus|grande|\bsh\b|honda|yamaha/],
  ['lixi', /li xi|tien mat|phong bi|bao li xi|tien thuong|trieu dong|voucher|the qua tang/], ['vang', /^(?!.*ruou).*(\bvang\b.*(9999|sjc|24k|chi|cay|luong|mieng)|(chi|cay|luong|mieng|nhan) vang)/],
];
export function doanHinh(chu) { const s = boDau(chu || ''); for (const [k, r] of LUAT) if (r.test(s)) return k; return 'hopqua'; }

// Tìm trên kho ảnh quốc tế thì chữ tiếng Anh ra nhiều kết quả hơn; giữ lại tên hãng, tên dòng
export function tuKhoa(chu) {
  const loai = doanHinh(chu);
  const hang = (chu.match(/[A-Za-z0-9][A-Za-z0-9.+-]*/g) || []).filter((t) => /^[A-Z]/.test(t) && !/^(Xe|Tu|Loa|May|Noi|Quat|Tivi|Smart|Chi|Dan|Bo|Cai|Chiec|Karaoke|TV)$/i.test(t) && !/[^\x00-\x7f]/.test(chu[chu.indexOf(t) + t.length] || ' '));
  return [...new Set([...hang, loai === 'hopqua' && hang.length ? '' : TIENG_ANH[loai]])].filter(Boolean).join(' ');
}

const DV = '(?:cái|chiếc|suất|phần|giải|máy)';
// "01 Xe Honda", "2 x Máy giặt", "Máy giặt x2", "Máy giặt (02 cái)", "Giải Nhất: 01 Xe máy"
export function docDanhSach(text) {
  const out = [];
  for (let d of String(text || '').split(/\n|;/)) {
    d = d.replace(/^[\s\-–—•*+●▪]+/, '').replace(/^\d+[.)]\s+/, '').replace(/\s+/g, ' ').trim().replace(/[.,]$/, '');
    if (!d) continue;
    let ten = '', sl = 1, m;
    if ((m = d.match(/^(giải [^:–-]{1,40}?)\s*[:–-]\s*(.+)$/i))) { ten = m[1]; d = m[2].trim(); }
    if ((m = d.match(new RegExp(`^(\\d\\.\\d{3}|\\d{1,4})\\s*(?:[x×]\\s+|${DV}\\s+(?!lọc|giặt|lạnh|nước|sấy|tính))?(?=\\S)(.+)$`, 'i')))) { sl = +m[1].replace('.', ''); d = m[2].trim(); }
    else if ((m = d.match(new RegExp(`^(.+?)\\s*[x×]\\s*(\\d{1,4})$`, 'i')))) { sl = +m[2]; d = m[1].trim(); }
    else if ((m = d.match(new RegExp(`^(.+?)\\s*[(:,-]\\s*(?:SL|số lượng)?:?\\s*(\\d{1,3})\\s*${DV}?\\s*\\)?$`, 'i')))) { sl = +m[2]; d = m[1].trim(); }
    if (!d) continue;
    if (!/^\p{Ll}\p{Lu}/u.test(d)) d = d[0].toLocaleUpperCase('vi') + d.slice(1); // giữ nguyên kiểu viết iPhone, eSIM
    out.push({ ten: (ten || d).slice(0, 60), hienVat: ten ? d.slice(0, 100) : '', soLuong: Math.min(5000, Math.max(1, sl)) });
  }
  return out.slice(0, 30);
}

// Danh sách thường viết từ quà lớn xuống nhỏ, còn quay thì từ nhỏ lên lớn.
// Giải nhiều suất quay trước; bằng nhau thì món viết sau quay trước, món đầu tiên để dành cuối.
export const xepThuTuQuay = (ds) => ds.map((g, i) => [g, i]).sort((a, b) => b[0].soLuong - a[0].soLuong || b[1] - a[1]).map((x) => x[0]);
