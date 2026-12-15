# Báo cáo rà soát giao diện

Thời điểm: 15/12/2026 01:16. Lần rà soát đầu tiên: 14/12/2026 17:59 (chế độ khởi tạo). Lần này: sửa cả 12 lỗi đã tìm thấy.

## Tóm tắt

Cả 12 lỗi đã được sửa. Bộ phát hiện tự động của impeccable (`detect`) giờ đối chiếu với DESIGN.md và không báo lỗi nào. Lệnh `tsc`, eslint và `next build` đều chạy qua. Mình đã xem lại trên trình duyệt: admin (điện thoại 375px và máy tính 1280px), trang chủ và trang sản phẩm landing (điện thoại).

### Điểm kỹ thuật (thang 0–4 của impeccable)

| Hạng mục | Trước | Sau | Nhận xét |
|---|---|---|---|
| Khả năng truy cập | 3 | 4 | Mọi cặp chữ/nền đo được đều ≥ 4,5:1, viền ô nhập ≥ 3:1, dải lỗi có `role="alert"` |
| Hiệu năng | 3 | 3 | Không đổi; chưa đo trên điện thoại thật |
| Chủ đề và giá trị chuẩn | 2 | 4 | Màu, bóng đổ, bo góc, cỡ chữ đều lấy từ giá trị khai báo trong `@theme` |
| Hiển thị theo cỡ màn hình | 4 | 4 | Không đổi |
| Mẫu xấu cần tránh | 4 | 4 | Không đổi |
| **Tổng** | **16/20** | **19/20** | |

### Số lỗi theo mức độ

| | Nghiêm trọng | Cao | Trung bình | Thấp |
|---|---|---|---|---|
| Tìm thấy | 0 | 2 | 5 | 5 |
| Còn lại | 0 | 0 | 0 | 0 |

## Lỗi đã sửa

| Mức độ | Lỗi | Cách sửa |
|---|---|---|
| Cao | Chữ đỏ trên nền đỏ nhạt chỉ 3,97:1 | Thêm màu `tomato-deep` (#b52d14, đạt 5,4:1) cho chữ trên nền đỏ nhạt: dải lỗi, nhãn "Bom hàng", "Từng hoàn", nút Huỷ, tồn kho thấp |
| Cao | Viền ô nhập, nút viền chỉ 1,35:1 | Thêm màu `line` (#868ba1, 3,4:1 trên trắng, 3,1:1 trên giấy) cho `.admin-input`, `.input`, `.btn-outline`, ô tìm đơn, chip size và thẻ gói trên form đặt hàng, khung chọn ảnh |
| Trung bình | Màu trạng thái đơn dùng bảng màu mặc định | Ánh xạ sang cobalt, vàng kem, đỏ, mực; thêm `leaf` (#1b6e45) cho "Giao xong" và "Đã nhận tiền" ([order-status.ts](src/lib/order-status.ts)) |
| Trung bình | Nút thẻ đơn hàng tự viết kiểu | Dùng `.btn`, `.btn-outline`, `.btn-danger`, `.btn-sm` ([order-card.tsx](src/components/admin/order-card.tsx)) |
| Trung bình | Dải lỗi viết lại 11 lần | Lớp chung `.alert-error`, thêm `role="alert"` |
| Trung bình | Ô tiền có chữ "đ" lặp 4 lần | Thành phần chung [money-input.tsx](src/components/admin/money-input.tsx), dùng ở Sản phẩm, Kho, Chi tiết đơn và bảng gói bán |
| Trung bình | 6 bóng đổ viết tay | Khai báo `shadow-card`, `shadow-hanging`, `shadow-hanging-sm`, `shadow-lift`, `shadow-cta`, `shadow-order-form`; thẻ đơn admin bỏ bóng, dùng `.panel` |
| Thấp | Chữ 9px trên thẻ treo nhỏ | Dùng `text-2xs` (11px), thẻ vẫn vừa trên điện thoại |
| Thấp | Chữ gợi ý trong ô 2,87:1 | Tăng lên mực nhạt 80% (4,54:1) |
| Thấp | Nút "Đăng xuất" khoảng 4,2:1 | Tăng lên trắng 75% (6,3:1) |
| Thấp | Dây phơi viết thẳng mã màu | `stroke="currentColor"` với lớp `text-ink` |
| Thấp | Nhãn trạng thái dài | "Mới – chờ xác nhận" → "Chờ xác nhận", "Giao thành công" → "Giao xong", "Đã nhận tiền COD" → "Đã nhận tiền" |

## Giá trị đã gom vào chuẩn

Khai báo trong `@theme` của `src/app/globals.css` và ghi vào DESIGN.md:

- Màu: `tomato-deep`, `leaf`, `line`.
- Cỡ chữ: `text-2xs` (11px), `text-input` (15px), `text-display` (42px), `text-display-sm` (38px).
- Bo góc: `rounded-card` (28px), `rounded-hero` (32px).
- Tỉ lệ ảnh: `aspect-product` (4:5).
- Bóng đổ: 6 lớp `shadow-*` như trên.
- Biểu tượng 18px dùng `size-4.5`.

## Còn lại (không phải lỗi)

Một số giá trị px dùng một lần cho bố cục riêng, không lặp lại nên chưa đưa thành giá trị chuẩn: khoảng cách cột biểu đồ (`gap-[3px]`), chiều rộng tối thiểu bảng (`min-w-[560px]`), vị trí chấm dòng thời gian, kích thước thẻ treo giá, vị trí ảnh trên dây phơi.
