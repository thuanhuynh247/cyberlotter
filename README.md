# CyberLotter

Phần mềm in vé số và quay số vui xuân cho trường học, hội đoàn, hoạt động gây quỹ. Miễn phí, chạy trên Windows 10/11 (64-bit), không cần mạng.

Bản đầu tiên ra đời khoảng năm 2007 ở Huế, viết giúp một trường tiểu học in vé quay số cho học sinh. Bản 2.0 viết lại từ đầu trên cùng ý tưởng.

![Màn hình in vé](https://github.com/thuanhuynh247/cyberlotter/releases/latest/download/Anh-in-ve.png)

![Màn hình quay số](https://github.com/thuanhuynh247/cyberlotter/releases/latest/download/Anh-quay-so.png)

## Tải về

Vào mục [Releases](https://github.com/thuanhuynh247/cyberlotter/releases/latest):

- `CyberLotter-Cai-dat-….exe`: bộ cài, có lối tắt ngoài màn hình
- `CyberLotter-Chay-ngay-….exe`: chép vào USB, bấm đúp là chạy

Ứng dụng chưa có chữ ký số nên Windows có thể hiện cảnh báo SmartScreen. Bấm **More info**, rồi **Run anyway**.

## In vé

1. Điền đơn vị, nội dung, đơn giá, số bắt đầu và số lượng. Vé hiện ngay bên phải.
2. Chọn mẫu vé, chọn 4, 5, 6, 8 hoặc 10 vé mỗi tờ A4.
3. Bấm **In thử một tờ** để kiểm tra lề. Vé in thử ghi "IN THỬ" thay cho số nên không lẫn với vé thật.
4. Bấm **In vé**, hoặc **Lưu PDF** để mang ra tiệm in.

**Cắt cả xấp rồi chồng lại**: in xong để nguyên xấp, cắt một lượt, rồi chồng các xấp từ trên xuống dưới. Vé tự liền số, không phải xếp tay.

## Quay số

1. Sửa cơ cấu giải và phần thưởng.
2. Nhập các vé chưa bán, ví dụ `1005, 1010-1020`. Những vé này không tham gia quay.
3. Bấm **Chiếu toàn màn hình** (F11), rồi **Quay số** (hoặc phím cách).
4. Bấm vào số trúng để ghi tên người trúng, hoặc báo vắng mặt để quay lại giải đó.
5. In biên bản, có đối chiếu số vé bán, tiền phải thu và chỗ ký.

Số trúng lấy từ bộ sinh số ngẫu nhiên mật mã của hệ điều hành, mọi vé có cơ hội như nhau. Kết quả được ghi xuống máy trước khi bánh số dừng.

## Dành cho người sửa mã

```
npm ci
npm test
npm start
npm run build:win
```

Mỗi lần đẩy lên nhánh `main`, GitHub Actions build trên `windows-latest`, chạy thử bản .exe rồi đưa lên Releases. Muốn ra bản mới, tăng `version` trong `package.json`.

Mã nguồn theo giấy phép MIT. Phông chữ trong `app/fonts` theo giấy phép OFL.
