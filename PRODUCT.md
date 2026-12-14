# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Khách mua (chính):** phụ huynh, chủ yếu là mẹ có con nhỏ, thấy quảng cáo Facebook/Instagram
  trên **điện thoại** rồi bấm vào. Họ đang lướt mạng xã hội, ít kiên nhẫn, cần thấy ngay sản phẩm,
  giá, size và cách đặt. Đặt hàng bằng form COD (nhận hàng, kiểm tra rồi mới trả tiền).
- **Chủ shop / nhân viên (phụ):** dùng trang `/admin` để xác nhận đơn qua điện thoại hoặc Zalo,
  quản lý sản phẩm, kho và xem dashboard.

## Product Purpose

Web bán hàng cho một **hộ kinh doanh nhỏ** đang thử nghiệm. Ngành hàng giai đoạn đầu: **quần áo,
đồ trẻ em**. Landing biến lượt bấm từ quảng cáo thành đơn COD. Thành công nghĩa là đơn giao
thành công (không chỉ là form được gửi), tỉ lệ hoàn thấp.

## Positioning

Không có giỏ hàng hay thanh toán online: chỉ một form đặt hàng ngắn, **xem hàng rồi mới trả tiền**.
Đó là lời hứa chính để giảm rủi ro cho người mua lần đầu từ quảng cáo.

## Operating Context

- Lượng truy cập đến từ quảng cáo Meta, có UTM. Pixel và Conversions API đo `Lead` và `Purchase`.
- Nhân viên gọi điện xác nhận từng đơn trước khi giao. Giao qua các hãng GHN/GHTK/Viettel Post.
- Chạy trên Vercel (thử nghiệm), database Neon, ảnh trên Cloudflare R2.

## Capabilities and Constraints

- Next.js 16 (App Router, Cache Components), Tailwind CSS 4, Prisma 7 + PostgreSQL.
- Sản phẩm có nhiều **gói bán** (ví dụ 1 bộ, combo 2 bộ) thay vì giỏ hàng.
- Tên thương hiệu **chưa có**: dùng tên tạm, đổi qua `NEXT_PUBLIC_SHOP_NAME`.
- Chưa có hệ thống đánh giá. Chưa có size/màu dạng biến thể trong dữ liệu (đang để trong tên gói).

## Evidence on Hand

- **Không có** đánh giá, số lượng đã bán, khách hàng tiêu biểu hay giải thưởng thật.
  **Không được bịa.** "Đã bán" chỉ hiện khi tính từ đơn giao thành công thật; không hiện sao đánh giá
  cho đến khi có hệ thống đánh giá.
- Chưa có ảnh sản phẩm thật. Ảnh mẫu chỉ để xem bố cục.

## Product Principles

1. Trung thực trước: chỉ dùng số liệu và lời hứa có thật (freeship, kiểm tra hàng, đổi trả nếu shop cam kết).
2. Điện thoại trước: mọi quyết định bố cục xét trên màn hình ~390px trước.
3. Đường đến nút đặt hàng ngắn nhất: giá, gói và form luôn trong tầm một lần cuộn.
4. Nhẹ và nhanh: khách đến từ quảng cáo trả tiền, trang chậm là mất đơn.

## Accessibility & Inclusion

Chữ tiếng Việt có dấu phải hiển thị chuẩn. Tương phản đủ đọc ngoài trời trên điện thoại.
Vùng bấm tối thiểu 44px.
