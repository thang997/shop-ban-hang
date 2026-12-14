# Shop bán hàng – Landing + Admin (COD)

Hệ thống bán hàng cho hộ kinh doanh nhỏ: chạy quảng cáo Facebook/Instagram → landing page → form đặt hàng COD → admin xử lý đơn đến khi tiền về.

Một project Next.js chung, tách trang:

| Phần | Đường dẫn | Ghi chú |
|---|---|---|
| Landing | `/`, `/sp/[slug]`, `/cam-on`, `/chinh-sach` | Form COD, Meta Pixel, lưu UTM |
| Admin | `/admin/...` (hoặc tên miền `admin.<domain>`) | Đăng nhập bằng mật khẩu |
| API | `/api/orders` | Nhận đơn, gửi Conversions API |

## Công nghệ

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · PostgreSQL · Prisma 7

## Chạy trên máy

Cần: Node.js 20+, PostgreSQL (dùng Docker hoặc cài trực tiếp).

```bash
npm install
cp .env.example .env           # rồi sửa giá trị, nhất là AUTH_SECRET và ADMIN_PASSWORD
npm run db:up                  # bật PostgreSQL bằng Docker (bỏ qua nếu đã có Postgres)
npm run db:migrate             # tạo bảng
npm run db:seed                # thêm sản phẩm mẫu
npm run dev
```

- Landing: http://localhost:3000 → http://localhost:3000/sp/san-pham-mau
- Admin: http://localhost:3000/admin (mật khẩu = `ADMIN_PASSWORD` trong `.env`)

Không có Docker: `npx prisma dev` tạo nhanh 1 Postgres tạm trên máy, chép `DATABASE_URL` nó in ra vào `.env`.

## Deploy

Giai đoạn thử nghiệm (0đ): **Neon** (database) + **Cloudflare R2** (ảnh) + **Vercel Hobby** hoặc **Netlify**.
Hướng dẫn từng bước: [DEPLOY.md](DEPLOY.md).

## Cấu trúc

```
src/
├── app/
│   ├── (landing)/         trang cho khách
│   ├── admin/login/       đăng nhập
│   ├── admin/(panel)/     tổng quan, đơn hàng, sản phẩm, kho
│   ├── admin/actions.ts   server actions của admin
│   └── api/orders/        nhận đơn COD
├── components/            form đặt hàng, Meta Pixel
├── lib/                   database, đơn hàng, trạng thái, CAPI, đăng nhập, lưu ảnh (S3/R2)
└── proxy.ts               chặn /admin chưa đăng nhập, map admin.<domain>
prisma/
├── schema.prisma          sản phẩm, gói bán, kho, khách, đơn, lịch sử
└── seed.ts
```

## Luồng đơn COD

```
Mới → Đã xác nhận → Đang giao → Giao thành công → Đã nhận tiền COD
 ↓          ↓              ↓              ↓
Huỷ        Huỷ        Hoàn hàng       Hoàn hàng
```

- **Đang giao**: tự trừ kho · **Hoàn hàng**: tự cộng lại kho
- **Giao thành công**: gửi sự kiện `Purchase` lên Meta (Conversions API)
- Khách gửi form: Pixel `Lead` + CAPI `Lead` cùng `eventId` (Meta tự bỏ trùng)

## Link quảng cáo

Gắn UTM vào link landing để biết đơn đến từ quảng cáo nào:

```
https://<domain>/sp/<slug>?utm_source=facebook&utm_campaign=<chiến dịch>&utm_content=<mẫu QC>
```

Trên Meta Ads có thể dùng tham số động: `utm_campaign={{campaign.name}}&utm_content={{ad.name}}`.

## Lộ trình

- [x] MVP: landing + form COD + Pixel/CAPI + UTM, admin đơn/sản phẩm/kho, dashboard
- [ ] Kết nối API vận chuyển (GHN/GHTK), đối soát COD, lọc bom hàng nâng cao
- [ ] Lấy chi phí quảng cáo từ Meta → chi phí / đơn, ROAS thật
- [ ] Chatbot AI Messenger/Instagram tự tạo đơn
- [ ] Sổ doanh thu hộ kinh doanh, tạm tính thuế, nhắc hạn kê khai
- [ ] Tài khoản nhân viên + phân quyền (hiện là 1 mật khẩu chung)
