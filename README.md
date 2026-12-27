# Xổ Số Vui

In vé số và quay số trúng thưởng cho trường học, công ty, hội đoàn. Miễn phí, của **AT Solution**. Chạy trên Windows 10/11 (64-bit).

**[Vào trang tải](https://github.com/thuanhuynh247/cyberlotter/releases/latest)** hoặc tải thẳng: [bộ cài đặt](https://github.com/thuanhuynh247/cyberlotter/releases/latest/download/Xo-So-Vui-Cai-dat.exe), [bản chạy ngay](https://github.com/thuanhuynh247/cyberlotter/releases/latest/download/Xo-So-Vui-Chay-ngay.exe).

![Trang Chương trình](https://github.com/thuanhuynh247/cyberlotter/releases/latest/download/Anh-1-chuong-trinh.png)

![Bày giải trên sân khấu](https://github.com/thuanhuynh247/cyberlotter/releases/latest/download/Anh-2-bay-giai.png)

![Tên người trúng hiện ngay khi quay](https://github.com/thuanhuynh247/cyberlotter/releases/latest/download/Anh-3-trung-giai.png)

## Dùng thế nào

1. **Chương trình.** Bấm **Tạo chương trình**, chọn dịp, ghi tên đơn vị. Mẫu vé, giải thưởng và sân khấu điền sẵn, sửa lại được hết. Làm cho nhiều trường, nhiều công ty thì mỗi nơi một chương trình; đơn vị đã làm lần trước được lấy lại logo và ảnh nền.
2. **Người tham gia** (không bắt buộc). Chép cột họ tên, bộ phận hoặc lớp trong Excel rồi dán vào. Tên in sẵn lên vé và cuống, quay trúng số nào hiện tên người đó. Bỏ trống thì app quay theo số vé.
3. **In vé.** 16 mẫu, 4 đến 10 vé mỗi tờ A4. **In thử một tờ** để xem lề, vé thử ghi "IN THỬ" nên không lẫn với vé thật. Mẫu **Ảnh của bạn** dùng nền do đơn vị chuẩn bị. Chọn **Cắt cả xấp rồi chồng lại** thì cắt một lượt, chồng các xấp theo thứ tự là vé tự liền số.
4. **Quay số.** Dán danh sách giải kiểu `02 Máy giặt`, hình minh họa tự chọn. Bấm **Chiếu toàn màn hình** (F11), bấm vào món quà để quay. Phím cách để quay, phím **B** đổi giữa màn bày giải và màn quay. Người trúng vắng mặt thì bấm vào số để quay lại giải đó. Xong thì in biên bản có đối chiếu số vé, tiền phải thu và chỗ ký.

Số trúng lấy từ bộ sinh số ngẫu nhiên mật mã của hệ điều hành, mọi vé có cơ hội như nhau. Kết quả được ghi xuống máy trước khi bánh số dừng.

## Dữ liệu và mạng

Chương trình, danh sách người tham gia và ảnh chỉ nằm trên máy của bạn. **Lưu ra tệp** tạo một tệp `.xosovui` chứa đủ mọi thứ, kể cả danh sách tên, để chép sang máy khác. App chỉ dùng mạng khi bạn bấm **Tìm ảnh** (Wikimedia Commons, Openverse) hoặc dán một địa chỉ ảnh. Ảnh giấy phép mở hiện tên tác giả ở góc màn bày giải; ảnh lấy từ Google hay trang bán hàng thì bạn tự chịu trách nhiệm về quyền sử dụng.

## Dành cho người sửa mã

```
npm ci
npm test
npm start
npm run build:win
```

Mỗi lần đẩy lên nhánh `main`, GitHub Actions build trên `windows-latest`, chạy thử bản .exe rồi đưa lên Releases. Muốn ra bản mới, tăng `version` trong `package.json`. Logo AT Solution (biểu tượng và bản ngang, dùng trên nền tối) ở `app/img/at-solution.svg` và `app/img/at-solution-ngang.svg`. Mã QR sinh bằng `node scripts/thuong-hieu.mjs`.

Hình 3D trong `app/img` tự dựng bằng Blender, mã ở `scripts/3d`. Ý tưởng bắt nguồn từ CyberLotter, phần mềm in vé số viết ở Huế khoảng năm 2007 cho một trường tiểu học.

Mã nguồn và hình theo giấy phép MIT. Phông chữ trong `app/fonts` theo giấy phép OFL.
