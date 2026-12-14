# Hướng dẫn deploy miễn phí (giai đoạn thử nghiệm)

| Thành phần | Dịch vụ | Chi phí |
|---|---|---|
| Database | Neon (PostgreSQL) | 0đ |
| Ảnh sản phẩm | Cloudflare R2 | 0đ (10 GB) |
| App + domain | Vercel Hobby (đang dùng) | 0đ |

> ⚠️ **Vercel Hobby chỉ dùng phi thương mại.** Chạy thử thì được. Khi bắt đầu
> **nhận đơn thật**, chuyển sang **Netlify (free, cho phép thương mại)**, xem mục 5,
> hoặc VPS. Code đã cấu hình sẵn cho cả hai, không cần sửa.

Tổng thời gian: khoảng 30 phút.

---

## 1. Database: Neon

**Cách nhanh nhất (đang dùng Vercel):** vào project trên Vercel → tab **Storage** →
**Create Database** → chọn **Neon** → Region **Singapore** → **Connect** vào project
(tích cả Production và Preview). Neon tự gắn `DATABASE_URL` và `DATABASE_URL_UNPOOLED`
vào project, **không cần khai `DIRECT_URL`**. Bỏ qua các bước dưới.

**Hoặc tự tạo trên trang Neon:**

1. Đăng ký tại https://neon.com (đăng nhập bằng GitHub cho nhanh).
2. **Create project**:
   - Name: `shop-ban-hang`
   - Postgres version: mặc định
   - **Region: AWS Asia Pacific (Singapore)**. Quan trọng: gần Việt Nam và gần Vercel `sin1`.
3. Vào **Dashboard → Connect**, lấy 2 chuỗi kết nối:
   - Bật **Connection pooling** → chép chuỗi (host có `-pooler`) → đây là **`DATABASE_URL`**
   - Tắt **Connection pooling** → chép chuỗi → đây là **`DIRECT_URL`**

## 2. Ảnh sản phẩm: Cloudflare R2

1. Đăng ký / đăng nhập https://dash.cloudflare.com.
2. Menu **R2 Object Storage**. Lần đầu Cloudflare yêu cầu thêm thẻ để kích hoạt R2,
   nhưng **không trừ tiền** nếu dùng trong gói free (10 GB lưu trữ).
3. **Create bucket**:
   - Name: `shop-images`
   - Location: **Asia-Pacific (APAC)**
4. Mở bucket → **Settings → Public access**:
   - **R2.dev subdomain → Allow access**. Chép URL dạng `https://pub-xxxx.r2.dev` → **`S3_PUBLIC_URL`**
   - (Sau này có domain trên Cloudflare thì dùng **Custom domain**, ví dụ `img.shop.vn`, để nhanh hơn
     và không bị giới hạn tốc độ của r2.dev.)
5. Quay lại trang R2 → **Manage API tokens → Create API token**:
   - Permissions: **Object Read & Write**
   - Specify bucket: chỉ chọn `shop-images`
   - Tạo xong, chép:
     - **Access Key ID** → `S3_ACCESS_KEY_ID`
     - **Secret Access Key** → `S3_SECRET_ACCESS_KEY` (chỉ hiện 1 lần)
     - Endpoint `https://<ACCOUNT_ID>.r2.cloudflarestorage.com` → `S3_ENDPOINT`
6. `S3_BUCKET` = `shop-images`, `S3_REGION` = `auto`.

## 3. Tạo bảng và dữ liệu mẫu (chạy 1 lần trên máy)

Điền `DATABASE_URL` và `DIRECT_URL` của Neon vào file `.env` trên máy, rồi:

```bash
npx prisma migrate deploy   # tạo bảng trên Neon
npm run db:seed             # (tuỳ chọn) thêm sản phẩm mẫu
```

Muốn chạy thử trên máy bằng Neon + R2 thì điền thêm các biến `S3_*` vào `.env` rồi `npm run dev`.

## 4. Deploy lên Vercel

1. Vercel → **Add New → Project** → chọn repo `shop-ban-hang` (hoặc vào project đang có).
2. **Settings → Environment Variables**, thêm (Environment: Production + Preview):

   | Biến | Giá trị |
   |---|---|
   | `DATABASE_URL` | chuỗi pooled của Neon |
   | `DIRECT_URL` | chuỗi direct của Neon |
   | `ADMIN_PASSWORD` | mật khẩu admin (đặt mạnh) |
   | `AUTH_SECRET` | chuỗi ngẫu nhiên ≥ 32 ký tự: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
   | `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_BUCKET`, `S3_PUBLIC_URL` | từ bước 2 |
   | `NEXT_PUBLIC_SHOP_NAME`, `NEXT_PUBLIC_HOTLINE`, `NEXT_PUBLIC_BUSINESS_INFO` | thông tin cửa hàng |

   Meta Pixel/CAPI (`NEXT_PUBLIC_FB_PIXEL_ID`, `META_*`) **để trống** khi chưa chạy quảng cáo.

3. **Deploy**. File `vercel.json` đã cấu hình sẵn:
   - chạy ở **Singapore** (`sin1`)
   - mỗi lần deploy tự chạy migration (`npm run build:deploy`)
4. **Settings → Domains**: thêm `shop.vn` và `admin.shop.vn` (thay bằng domain của bạn).
   `admin.shop.vn` tự mở trang quản trị.

Từ giờ mỗi lần push code lên GitHub, Vercel tự deploy lại.

## 5. Khi bắt đầu bán thật: chuyển sang Netlify (vẫn 0đ)

1. https://app.netlify.com → **Add new project → Import from Git** → chọn repo.
2. Build command tự lấy từ `netlify.toml`.
3. **Site configuration → Environment variables**: thêm đúng các biến như bước 4.
4. **Site configuration → Build & deploy → Functions region**: chọn **Singapore**.
5. **Domain management**: thêm `shop.vn`, `admin.shop.vn`, rồi trỏ DNS theo hướng dẫn của Netlify
   (gỡ domain khỏi Vercel trước).

Giới hạn Netlify free: 300 credit/tháng, **hết thì web tạm dừng** đến tháng sau. Đơn đều rồi
thì nên chuyển sang VPS + Coolify (khoảng 150–300 nghìn/tháng).

---

## Kiểm tra sau khi deploy

- [ ] Mở `https://<domain>/` thấy danh sách sản phẩm
- [ ] Vào `/admin`, đăng nhập được
- [ ] Admin → Sản phẩm → **Chọn ảnh** → ảnh hiện ra (tải lên R2 thành công)
- [ ] Đặt thử 1 đơn ở landing → đơn hiện trong Admin → Đơn hàng

## Lỗi thường gặp

| Lỗi | Cách xử lý |
|---|---|
| Build lỗi ở `prisma migrate deploy` | Kiểm tra `DIRECT_URL` (không có `-pooler`), project Neon chưa bị xoá |
| Tải ảnh báo "kiểm tra cấu hình R2" | Sai `S3_ENDPOINT` hoặc key, hoặc token không có quyền với bucket |
| Ảnh tải lên được nhưng không hiện | Chưa bật Public access (r2.dev) hoặc `S3_PUBLIC_URL` sai |
| Lần đầu mở web chậm khoảng 1 giây | Neon free tự "ngủ" khi không có truy cập, bình thường |
