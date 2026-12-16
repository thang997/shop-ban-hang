---
version: 1
slug: "src-app-landing"
primary_target: "src/app/(landing)"
related_targets: ["src/components/order-form.tsx"]
---

# Landing bán hàng (trang chủ + trang sản phẩm)

Mode: Persuade. Khách: phụ huynh lướt FB/IG trên điện thoại, bấm quảng cáo quần áo trẻ em. Việc cần làm: chọn đúng size cho bé, chọn gói, đặt COD trong một lần cuộn. Bằng chứng: chỉ số thật (đã bán tính từ đơn giao thành công, ẩn khi ít); không sao đánh giá. Ảnh mẫu là ảnh stock để xem bố cục.

## Direction contract

THESIS: Trang như một chiếc mác quần áo trẻ em: giá nằm trên thẻ treo, size đọc theo tuổi và chiều cao của bé. Từ chối bố cục mặc định "ảnh trái, form đỏ phải, checklist tick xanh".

OWN-WORLD: Màu bút sáp: xanh cobalt #2346D9 phủ mảng lớn, vàng nắng #FFC83D làm nền nhấn, đỏ cà chua #F0532D cho giá; nền trắng ngả xanh rất nhạt. Chữ tiêu đề Baloo 2 tròn đậm, chữ thường Be Vietnam Pro. Thành phần: thẻ treo có lỗ đục và dây, nhãn dệt viền khâu nét đứt, chip size hai dòng (tuổi / cm), hàng 3 cam kết đứng yên.

STORY: Thấy ảnh bé mặc đẹp → biết giá và gói ngay trên thẻ treo → chọn size theo chiều cao bé → yên tâm vì xem hàng rồi mới trả tiền → điền 3 ô và đặt.

FIRST VIEWPORT: Trang sản phẩm mobile: ảnh vuông bo góc lớn, nhãn dệt nhóm hàng ở góc trên, thẻ treo giá chéo nhẹ ở góc phải. Dưới ảnh: tên Baloo 2 cỡ lớn, mô tả ngắn, nút cobalt "Đặt hàng – xem hàng rồi trả tiền" và hàng 3 cam kết, tất cả trong màn hình đầu. Thanh đặt hàng dính đáy chỉ hiện khi nút đầu trang và form đã khuất. Thứ tự phần (theo landing-page-plan): đầu trang → điểm nổi bật → form → 3 bước đặt hàng → bảng size + tư vấn → chi tiết → câu hỏi thường gặp → lời mời đặt cuối trang. Từ 1024px: hai cột, form dính bên phải.

FORM: Kết hợp mẫu E (lưới kiểu app, chip nhóm), F (thẻ chọn gói, chip nổi trên ảnh), A (dải chữ chạy), D (hàng biểu tượng cam kết); lựa chọn thứ 1. seed: none (pinned) — người dùng: "chọn best solution đi, kết hợp cũng đc".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
