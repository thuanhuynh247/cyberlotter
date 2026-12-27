# CyberLotter

Phần mềm in vé số và quay số trúng thưởng cho trường học, hội đoàn, hoạt động gây quỹ và tiệc tất niên công ty. Miễn phí, chạy trên Windows 10/11 (64-bit).

Bản đầu tiên ra đời khoảng năm 2007 ở Huế, viết giúp một trường tiểu học in vé quay số cho học sinh. Bản 2 viết lại từ đầu trên cùng ý tưởng.

![Bày giải trên sân khấu](https://github.com/thuanhuynh247/cyberlotter/releases/latest/download/Anh-bay-giai.png)

![Màn hình quay số](https://github.com/thuanhuynh247/cyberlotter/releases/latest/download/Anh-quay-so.png)

![Màn hình in vé](https://github.com/thuanhuynh247/cyberlotter/releases/latest/download/Anh-in-ve.png)

## Tải về

Vào mục [Releases](https://github.com/thuanhuynh247/cyberlotter/releases/latest):

- `CyberLotter-Cai-dat-….exe`: bộ cài, có lối tắt ngoài màn hình
- `CyberLotter-Chay-ngay-….exe`: chép vào USB, bấm đúp là chạy

Ứng dụng chưa có chữ ký số nên Windows có thể hiện cảnh báo SmartScreen. Bấm **More info**, rồi **Run anyway**.

## Chuẩn bị giải thưởng

1. Vào **Quay số**, bấm **Dán danh sách**. Mỗi dòng một giải, ví dụ `02 Máy giặt` hoặc `Giải Nhất: 01 xe máy`. Hình minh họa tự chọn theo tên, món lớn nhất để quay cuối.
2. Bấm vào hình của từng giải để đổi ảnh: chọn trong 18 hình có sẵn, lấy từ máy, chép ảnh trên mạng rồi dán bằng Ctrl+V, hoặc tìm trong kho ảnh miễn phí. Ảnh sản phẩm nền trắng được tách nền tự động.
3. Chọn nền sân khấu: nhung đỏ, nhung xanh, hoặc **Ảnh công ty** (nên dùng ảnh ngang 1920 × 1080). Nếu ảnh đã có sẵn chữ và phần thưởng, bỏ tick **Bày các giải** và **Hiện logo, tên đơn vị**.

## In vé

1. Điền đơn vị, nội dung, đơn giá, số bắt đầu và số lượng. Đơn giá 0 thì vé ghi "Phiếu dự thưởng".
2. Chọn mẫu vé. Mẫu **Lụa đỏ**, **Lụa xanh**, **Ảnh công ty** in kèm hình giải thưởng. Năm mẫu còn lại nhẹ mực hơn.
3. Bấm **In thử một tờ** để kiểm tra lề. Vé in thử ghi "IN THỬ" thay cho số nên không lẫn với vé thật.
4. Bấm **In vé**, hoặc **Lưu PDF** để mang ra tiệm in.

**Cắt cả xấp rồi chồng lại**: in xong để nguyên xấp, cắt một lượt, rồi chồng các xấp từ trên xuống dưới. Vé tự liền số, không phải xếp tay.

## Quay số

1. Nhập các vé chưa bán hoặc chưa phát, ví dụ `1005, 1010-1020`. Những vé này không tham gia quay.
2. Bấm **Chiếu toàn màn hình** (F11). Bấm vào món quà trên bục, hoặc phím cách, để vào quay. Phím **B** đổi qua lại giữa màn bày giải và màn quay.
3. Bấm vào số trúng để ghi tên người trúng, hoặc báo vắng mặt để quay lại giải đó.
4. In biên bản, có đối chiếu số vé, tiền phải thu và chỗ ký.

Số trúng lấy từ bộ sinh số ngẫu nhiên mật mã của hệ điều hành, mọi vé có cơ hội như nhau. Kết quả được ghi xuống máy trước khi bánh số dừng.

## Ảnh và mạng

Ứng dụng chỉ dùng mạng khi bạn bấm **Tìm ảnh** (Wikimedia Commons, Openverse) hoặc dán một địa chỉ ảnh. Ảnh giấy phép mở hiện tên tác giả ở góc màn bày giải. Ảnh lấy từ Google hay trang bán hàng thì bạn tự chịu trách nhiệm về quyền sử dụng. Ảnh được cất trên máy và đi kèm khi **Lưu** bộ vé.

## Dành cho người sửa mã

```
npm ci
npm test
npm start
npm run build:win
```

Mỗi lần đẩy lên nhánh `main`, GitHub Actions build trên `windows-latest`, chạy thử bản .exe rồi đưa lên Releases. Muốn ra bản mới, tăng `version` trong `package.json`.

Hình 3D trong `app/img` tự dựng bằng Blender, mã ở `scripts/3d` (`pip install bpy`, chạy `phan_thuong.py`, `san_khau.py`, rồi `xuat_anh.py`).

Mã nguồn và hình theo giấy phép MIT. Phông chữ trong `app/fonts` theo giấy phép OFL.
