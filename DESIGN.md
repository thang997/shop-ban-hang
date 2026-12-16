---
name: Shop bán hàng COD (quần áo trẻ em)
description: Landing đặt hàng COD trên điện thoại và trang quản lý đơn cho hộ kinh doanh nhỏ.
colors:
  cobalt: "#2346d9"
  cobalt-deep: "#1a33a8"
  sun: "#ffc83d"
  sun-soft: "#fff1c4"
  tomato: "#d93a1e"
  tomato-deep: "#b52d14"
  leaf: "#1b6e45"
  line: "#868ba1"
  paper: "#f3f6ff"
  ink: "#16204a"
  ink-soft: "#4a5378"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Baloo 2, Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "2.625rem"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.02em"
  display-sm:
    fontFamily: "Baloo 2, Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "2.375rem"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Baloo 2, Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1
  title:
    fontFamily: "Baloo 2, Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
  input:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
  caption:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
  micro:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.3
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  card: "28px"
  hero: "32px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.white}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.cobalt-deep}"
  button-outline:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "40px"
  button-small:
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "32px"
  input-admin:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "44px"
  input-landing:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
  panel:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.lg}"
    padding: "16px"
  chip-filter:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "6px 14px"
  chip-filter-active:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.white}"
  button-danger:
    backgroundColor: "{colors.white}"
    textColor: "{colors.tomato-deep}"
    rounded: "{rounded.md}"
    height: "40px"
  alert-error:
    backgroundColor: "{colors.tomato}"
    textColor: "{colors.tomato-deep}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  price-cod:
    textColor: "{colors.tomato}"
    typography: "{typography.title}"
---

# Design System: Shop bán hàng COD (quần áo trẻ em)

## Overview

**Creative North Star: "Chiếc mác áo bút sáp"**

Cả hệ thống lấy cảm hứng từ đồ vật quen thuộc của quần áo trẻ em: thẻ treo giá, nhãn dệt khâu viền, dây phơi kẹp gỗ. Màu như hộp bút sáp: xanh cobalt phủ mảng lớn, vàng nắng làm nền nhấn, đỏ cà chua chỉ dành cho giá và cảnh báo. Chữ tiêu đề tròn, dày (Baloo 2), chữ thân dễ đọc có dấu tiếng Việt chuẩn (Be Vietnam Pro).

Hệ thống có hai bề mặt. **Landing** (thuyết phục) được phép vui: thẻ treo đung đưa, viền khâu nét đứt, dải chạy chữ lời hứa. **Admin** (vận hành) theo bố cục **TailAdmin** (mã nguồn mở MIT, github.com/TailAdmin/free-nextjs-admin-dashboard): nền xám nhạt, thanh bên trắng, thẻ trắng viền xám mảnh, một phông chữ, giữ cobalt làm màu chính. Admin dùng nhiều nhất trên điện thoại của chủ shop khi gọi xác nhận đơn.

Từ chối: bố cục bán hàng mặc định "ảnh trái, form đỏ phải, checklist tick xanh"; sao đánh giá và số đã bán bịa; emoji làm biểu tượng.

**Key Characteristics:**
- Điện thoại trước, mọi bố cục xét ở ~375–390px trước.
- Một màu chủ đạo (cobalt) cho hành động; đỏ cà chua chỉ cho tiền và lỗi.
- Bo góc lớn, mềm; khối phẳng, chiều sâu bằng nền tông chứ không bằng bóng đổ.
- Số tiền và số lượng luôn dùng số đều nhau (`tabular-nums`), định dạng `189.000đ`.

## Colors

Bảng màu bút sáp: một xanh đậm làm xương sống, một vàng ấm làm nền vui, một đỏ cho tiền; nền giấy ngả xanh rất nhạt.

### Primary
- **Xanh cobalt** (#2346d9): nút chính, liên kết, mục điều hướng đang chọn, chip lọc đang chọn, cột biểu đồ hôm nay, viền ô nhập khi đang gõ.
- **Xanh cobalt sâu** (#1a33a8): trạng thái rê chuột của nút chính, chân trang landing.

### Secondary
- **Vàng nắng** (#ffc83d): nền khối hero landing, biểu tượng nhấn trên nền cobalt.
- **Vàng kem** (#fff1c4): nền ảnh sản phẩm, nhãn nhóm hàng, nền ghi chú của khách, rê chuột trên ô thẻ trắng.

### Tertiary
- **Đỏ cà chua** (#d93a1e): giá bán, số tiền COD, nền lỗi (độ mờ 10%), tồn kho hết. Không dùng cho trang trí.
- **Đỏ gạch** (#b52d14): chữ đỏ đặt trên nền đỏ nhạt (dải lỗi, nhãn "Bom hàng", nút Huỷ). Đạt 5,4:1; đỏ cà chua trên nền đỏ nhạt chỉ đạt 4:1 nên không dùng.
- **Xanh lá** (#1b6e45): chỉ cho trạng thái đơn "Giao xong" (nền 12%) và "Đã nhận tiền" (nền đặc).

### Neutral
- **Mực** (#16204a): chữ chính.
- **Mực nhạt** (#4a5378): chữ phụ, gợi ý, tiêu đề cột bảng.
- **Giấy** (#f3f6ff): nền trang, nền nhóm ô, rê chuột dòng bảng.
- **Trắng** (#ffffff): mặt khối, thẻ, ô nhập.
- **Viền** (#868ba1): viền ô nhập và nút viền ở landing. Đạt 3,4:1 trên trắng, 3,1:1 trên giấy. Trong admin `.admin-theme` đổi thành xám 300 (#d0d5dd) như TailAdmin; nhãn luôn nằm trên ô nên không dựa vào viền để nhận ra ô.

### Màu trạng thái đơn
Khai báo trong `STATUS_BADGE` (`src/lib/order-status.ts`), hiện bằng `<StatusBadge>`. Theo nhãn nhạt của TailAdmin:
- Chờ xác nhận: `badge-warning` (nền cam 50, chữ cam 700).
- Đã xác nhận: `badge-primary` (nền cobalt 8%, chữ cobalt).
- Đang giao: `badge-info` (nền xanh trời 50, chữ xanh trời 700).
- Giao xong: `badge-success` (nền xanh lá 50, chữ xanh lá 700).
- Đã nhận tiền: `badge-success-solid` (nền xanh lá, chữ trắng).
- Hoàn hàng: `badge-error` (nền đỏ 50, chữ đỏ 700).
- Đã huỷ: `badge-light` (nền xám 100, chữ xám 700).
Riêng admin được dùng thang `gray`, `green`, `red`, `orange`, `sky` của Tailwind cho nhãn, đúng như TailAdmin; landing thì không.

### Named Rules
**Quy tắc Đỏ là tiền.** Đỏ cà chua chỉ xuất hiện ở số tiền, lỗi và cảnh báo. Thấy đỏ là biết cần chú ý.

**Quy tắc Một nút xanh.** Mỗi khối chỉ có một nút cobalt đặc là hành động chính; các hành động khác là nút viền.

## Typography

**Display Font:** Baloo 2 (dự phòng Be Vietnam Pro, system-ui)
**Body Font:** Be Vietnam Pro (dự phòng system-ui)

**Character:** Baloo 2 tròn, dày, thân thiện như chữ trên mác đồ trẻ em; Be Vietnam Pro gọn, rõ dấu tiếng Việt cho mọi chữ đọc.

### Hierarchy
- **Display** (700, 42px / `text-display`, line-height 0.95): tiêu đề hero landing.
- **Display nhỏ** (700, 38px / `text-display-sm`, line-height 0.98): tên sản phẩm trên trang chi tiết.
- **Headline** (600, 24px / `text-2xl`, điện thoại 20px): tiêu đề trang admin. Admin chỉ dùng phông Be Vietnam Pro, không dùng Baloo.
- **Title** (700, 20–24px): tiêu đề khu vực, số tiền COD, số liệu ô thống kê.
- **Body** (400, 15–16px, line-height 1.6): mô tả, nội dung form. Đoạn dài giới hạn 65ch.
- **Label** (500, 14px): nhãn ô nhập, chữ nút, chip.
- **Input** (400, 15px / `text-input`): chữ trong ô nhập admin, giá trên thẻ treo nhỏ.
- **Caption** (400, 12px): gợi ý dưới ô, thời gian, tiêu đề cột bảng.
- **Micro** (500, 11px / `text-2xs`): chữ thanh điều hướng đáy, nhãn trục biểu đồ, chữ phụ trên thẻ treo nhỏ. Không có cỡ nào nhỏ hơn.

### Named Rules
**Quy tắc Tiêu đề tròn.** Baloo 2 chỉ dùng cho tiêu đề và con số lớn; không dùng cho đoạn văn, nhãn hay nút.

## Layout

- Mốc màn hình theo Tailwind: `sm` 640px, `md` 768px, `lg` 1024px.
- **Landing:** một cột trên điện thoại, lưới sản phẩm 2 cột; từ `md` trang sản phẩm chia hai cột (ảnh 1.1fr, form 1fr, form dính khi cuộn). Thanh đặt hàng dính đáy chỉ trên điện thoại, tự ẩn khi thấy form hoặc chân trang.
- **Admin:** vùng admin bọc trong lớp `.admin-theme` (đổi mực sang xám #1d2939 / #667085, nền #f9fafb, tắt phông tiêu đề). Dưới `lg` có thanh trên cùng và thanh điều hướng 5 mục dính đáy (chừa `pb-24`); từ `lg` có thanh bên trắng rộng 260px và thanh trên cùng cao 72px có ô tìm đơn. Bảng đơn hàng chỉ hiện từ `xl`, nhỏ hơn dùng thẻ 2 cột.
- Danh sách đơn: thẻ trên điện thoại, bảng từ `md`. Form nhập kho đứng cạnh bảng từ `lg`.
- Nhịp khoảng cách: 4 / 8 / 12 / 16 / 24 / 32px; khoảng cách giữa các khu vực trang 24–32px.

## Elevation & Depth

Phẳng là mặc định. Chiều sâu đến từ nền tông (giấy → trắng) và viền rất mảnh (`ring-1` mực 6%). Bóng đổ chỉ dùng ở landing cho vật thể "cầm được": thẻ treo giá, ảnh trên dây phơi, khối form đặt hàng.

### Shadow Vocabulary
Khai báo trong `@theme` của `globals.css`, dùng bằng lớp `shadow-*`:
- **Viền khối** (`border border-gray-200`, lớp `.panel`, bo 16px): mọi khối trắng trong admin, kể cả thẻ đơn hàng và thẻ số liệu.
- **`shadow-card`** (`0 1px 2px rgb(22 32 74 / 0.06)`): dự phòng cho thẻ nổi nhẹ.
- **`shadow-hanging`** (`0 6px 16px -6px rgb(22 32 74 / 0.45)`): thẻ treo giá.
- **`shadow-hanging-sm`** (`0 2px 8px -4px rgb(22 32 74 / 0.4)`): nút gọi trên thanh đầu landing.
- **`shadow-lift`** (`0 10px 20px -10px rgb(22 32 74 / 0.55)`): ảnh kẹp trên dây phơi.
- **`shadow-cta`** (`0 10px 20px -12px rgb(35 70 217 / 0.9)`): nút đặt hàng lớn.
- **`shadow-order-form`** (`0 18px 40px -24px rgb(22 32 74 / 0.45)`): khối form đặt hàng landing.

### Named Rules
**Quy tắc Admin phẳng.** Trong admin không thêm bóng đổ lớn; nút và ô nhập chỉ có bóng rất nhẹ `shadow-theme-xs` như TailAdmin.

## Shapes

Bo góc lớn và mềm như góc vải. Ô nhập và nút 12px, khối 16px, ảnh sản phẩm 28px (`rounded-card`) và 32px trên trang chi tiết, form đặt hàng (`rounded-hero`), chip và nhãn bo tròn hẳn. Ảnh sản phẩm luôn tỉ lệ 4:5 (`aspect-product`). Đường nét đứt (`.stitch`) mô phỏng đường khâu trên nhãn dệt; chỉ dùng ở landing.

## Components

### Buttons
- **Shape:** bo 8px (`rounded-lg`), cao 40px; `.btn-sm` 36px, `.btn-xs` 32px (nút trong dòng bảng), `.btn-lg` 44px.
- **Primary (`.btn`):** nền cobalt, chữ trắng 14px vừa, bóng `shadow-theme-xs`.
- **Hover / Focus:** rê chuột chuyển cobalt sâu và bóng `shadow-theme-sm`; tập trung bằng bàn phím có vòng sáng cobalt.
- **Nhấn / Vô hiệu:** mọi nút lún 1px khi nhấn (tắt khi người dùng giảm chuyển động), chuyển màu 150ms; vô hiệu mờ 50% và không phản hồi rê chuột. Mọi nút bấm được có con trỏ bàn tay (`@layer base`, vì Tailwind 4 bỏ mặc định này).
- **Outline (`.btn-outline`):** nền trắng, viền xám 300; rê chuột viền xám 400 + nền xám 100, nhấn nền xám 200.
- **Ghost (`.btn-ghost`):** không nền, rê chuột nền xám 100, nhấn xám 200; dùng cho nút "⋯" mở menu.
- **Chỉ biểu tượng (`.btn-icon`):** vuông 40px, ghép với `.btn-outline` hoặc `.btn-ghost`; luôn có `aria-label`.
- **Nguy hiểm (`.btn-outline .btn-danger`):** nút viền chữ đỏ để mở hộp thoại Huỷ, Hoàn hàng, Đánh dấu bom hàng; rê chuột nền đỏ 8%, viền đỏ nhạt.
- **Xác nhận nguy hiểm (`.btn-destructive`):** nền đỏ đặc, chỉ dùng cho nút xác nhận bên trong hộp thoại.

### Badges
`.badge` + một sắc: `badge-primary`, `badge-success`, `badge-success-solid`, `badge-error`, `badge-warning`, `badge-info`, `badge-light`, `badge-sun`. Bo tròn, chữ 12px vừa. Dùng cho trạng thái đơn, cảnh báo khách, tồn kho, số đếm.

### Modal (`src/components/admin/modal.tsx`)
Thẻ `<dialog>` gốc: nền tối 50% + mờ nhẹ, hộp trắng bo 16px, viền xám, bóng `shadow-theme-lg`, nút đóng tròn góc phải, Esc hoặc bấm ra ngoài để đóng, gửi form bên trong thì tự đóng. Cỡ `sm` 448px (xác nhận), `md` 576px, `lg` 768px (form dài, tự cuộn). Nút cuối hộp: `<ModalClose />` ("Thôi") bên trái nút chính. Mọi thao tác huỷ, hoàn, đánh dấu bom hàng phải qua hộp xác nhận. Khi hộp thoại mở, trang phía sau khoá cuộn (`html:has(dialog[open])`), admin luôn giữ chỗ thanh cuộn (`scrollbar-gutter: stable`) để trang không giật; thanh cuộn trong hộp thoại và danh sách chọn là loại mảnh.

### Dropdown (`src/components/admin/dropdown.tsx`)
Menu nổi định vị theo màn hình (không bị bảng cắt), hộp trắng bo 12px, viền xám 200, đệm 6px, bóng `shadow-theme-lg`, rộng tối thiểu 224px. Hiện ra 120ms từ góc nút mở (mờ dần + phóng nhẹ, tắt khi giảm chuyển động). Mục dùng `.dropdown-item`: cao 40px, biểu tượng 18px xám 400 đậm lên khi rê chuột, nền xám 100 khi rê chuột hoặc chọn bằng phím. Mục huỷ thêm `.dropdown-item-danger` và đặt sau vạch ngăn `<hr className="dropdown-sep" />`. Nút mở giữ nền xám khi menu đang mở; mũi tên (nếu có) xoay 180°. Phím ↓ trên nút mở để mở menu, ↑ ↓ Home End đi giữa các mục, Esc đóng và trả con trỏ về nút mở; bấm ra ngoài, cuộn trang hoặc chọn một mục thì đóng.

### Ô chọn (`select.admin-input`)
Trình duyệt hỗ trợ `appearance: base-select` (Chrome/Edge 135+) thì danh sách chọn vẽ theo giao diện admin: hộp trắng bo 12px như menu, cao tối đa 320px (7 mục vừa khít, không hiện thanh cuộn thừa), mục cao 40px, rê chuột nền xám 100, mục đang chọn nền cobalt 8% chữ cobalt có dấu ✓, mũi tên mảnh xoay lên khi mở, ô viền cobalt khi đang mở. Dòng gợi ý trống bị vô hiệu ("Chọn sản phẩm") không hiện trong danh sách. Trình duyệt khác (Safari, Firefox) giữ danh sách gốc của hệ điều hành.

### Bảng (`TableCard` + `.data-table`)
Thẻ trắng có tiêu đề 18px + mô tả + nút bên phải, bảng tràn hai mép. Đầu bảng nền xám 50, chữ 12px; ô đệm 16px (từ `sm` 20px). Cột "Thao tác" căn phải: nút bước tiếp + menu "⋯". Trên điện thoại ẩn cột phụ hoặc đổi sang danh sách gọn.

### Phân trang (`Pagination` trong ui.tsx, `pageOf`/`pageHref` trong `src/lib/paging.ts`)
Danh sách dài trong admin phân trang phía server. Tham số `?trang=` (trang hiện tại) và `?so=` (số dòng mỗi trang: 10, 20, 50, 100; mặc định 20). Chuyển trang, đổi số dòng, đổi tab lọc và tìm kiếm đều giữ nguyên các tham số còn lại. Thanh nằm cuối thẻ bảng: bên trái ô chọn số dòng "20 / trang" + "21–40 trong 134 đơn"; bên phải Trước / số trang / Sau, trang hiện tại nền cobalt đặc chữ trắng, `aria-current="page"`. Điện thoại: Trước, "Trang 2/7", Sau. Đổi số dòng thì giữ dòng đầu tiên đang xem trong khung. Từ 10 dòng trở xuống thì không hiện thanh.

### Biểu tượng (`src/components/admin/icons.tsx`)
Bộ biểu tượng TailAdmin (MIT) cho toàn admin, nét 1.5, cỡ 20–24px. Landing vẫn dùng `lucide-react`.

### Thanh lọc dạng tab
Nhóm nút trên nền xám 100 bo 8px; mục đang chọn nền trắng, bóng `shadow-theme-xs`, `aria-current="page"`. Dùng cho lọc trạng thái đơn và chọn khoảng ngày báo cáo.

### Cards / Containers
- **Corner Style:** 16px (`rounded-2xl`).
- **Background:** trắng trên nền giấy.
- **Shadow Strategy:** xem Elevation, viền 6% thay cho bóng.
- **Internal Padding:** 16px, từ `sm` 20px (`.panel`).

### Inputs / Fields
- **Style (admin, `.admin-input`):** cao 44px, bo 8px, viền xám 300, rê chuột viền xám 400, nền trắng, chữ 14px, bóng `shadow-theme-xs`, khi chọn viền cobalt + vòng sáng cobalt 20%. Chữ gợi ý xám 400, phải nhạt hẳn so với chữ thật. Ô nhiều dòng tự cao; dropdown có mũi tên riêng, ô chọn bắt buộc chưa chọn thì chữ xám 400.
- **Ô tiền (`MoneyInput`):** bàn phím số, tự chèn dấu chấm hàng nghìn khi gõ (`189.000`), giữ đúng vị trí con trỏ, số căn phải, chữ "đ" cố định bên phải. Server bỏ dấu chấm khi đọc. Không dùng `<input>` thường cho tiền.
- **Style (landing, `.input`):** bo 16px, viền 2px, chữ 16px để điện thoại không phóng to.
- **Focus:** viền cobalt + vòng sáng cobalt 12%.
- **Error / Disabled:** lỗi hiện bằng `.alert-error` (nền đỏ 10%, chữ đỏ gạch, `role="alert"`) phía trên form; vô hiệu nền giấy, chữ mực nhạt.
- **Nhãn (`.field`, `.field-hint`):** nhãn 14px đậm vừa ở trên, gợi ý 12px mực nhạt ở dưới.

### Navigation
- **Admin máy tính:** thanh bên trắng viền phải xám, nhãn nhóm "MENU" chữ hoa xám nhạt, mục đang chọn nền cobalt 8% chữ cobalt, mục khác chữ xám đậm rê chuột nền xám 100. Cuối thanh bên có ô "Trang bán hàng".
- **Admin điện thoại:** thanh đáy 5 cột, biểu tượng + chữ 11px, mục đang chọn màu cobalt.
- **Landing:** thanh trên dính, tên shop + nút gọi bo tròn.

### Thẻ treo giá (signature)
Thẻ hình mác áo treo nghiêng, có lỗ xỏ dây, giá đỏ đậm và giá gốc gạch ngang. Bản lớn đung đưa một lần khi mở trang (tắt khi người dùng giảm chuyển động).

### Bảng nhập nhiều dòng (`RowsEditor`)
Dùng cho gói bán và size: mỗi dòng một bộ ô, nút thêm và xoá dòng; gửi lên server dạng `a | b | c` mỗi dòng.

## Do's and Don'ts

### Do:
- **Do** dùng đúng tên màu đã khai báo (`cobalt`, `sun`, `tomato`, `ink`, `paper`...) và độ mờ của chúng.
- **Do** viết tiền bằng `formatVnd` và luôn kèm `tabular-nums`.
- **Do** giữ vùng bấm tối thiểu 40px (44px cho nút chính trên điện thoại).
- **Do** dùng biểu tượng trong `src/components/admin/icons.tsx` cho admin, `lucide-react` cho landing, luôn `aria-hidden` khi đi kèm chữ.

### Don't:
- **Don't** dùng emoji làm biểu tượng.
- **Don't** dùng chữ gradient, nhãn kiểu "eyebrow" viết hoa nhỏ phía trên tiêu đề.
- **Don't** hiện sao đánh giá hay số đã bán không có thật.
- **Don't** thêm bảng màu Tailwind mặc định (`zinc`, `rose`, `emerald`...) vào phần mới; admin chỉ được dùng thêm `gray`, `green`, `red`, `orange`, `sky` qua các lớp `.badge-*`.

### Quy ước khi viết phần mới
- **Chỉ dùng giá trị đã khai báo.** Màu, cỡ chữ, khoảng cách, bo góc lấy từ phần đầu tệp này. Không viết mã màu, `text-[13px]`, `rounded-[20px]` hay bóng đổ tự chế; cần giá trị mới thì thêm vào đây trước.
- **Tái sử dụng trước khi tạo mới.**
  - Kiểu chung trong `src/app/globals.css`: `.btn`, `.btn-outline`, `.btn-ghost`, `.btn-danger`, `.btn-destructive`, `.btn-sm`, `.btn-xs`, `.btn-icon`, `.badge-*`, `.dropdown-item`, `.table-card`, `.admin-input`, `.field`, `.field-hint`, `.panel`, `.data-table`, `.alert-error`, `.input` (landing), `.stitch`.
  - Thành phần admin trong `src/components/admin/`: `PageHeader`, `Card`, `TableCard`, `StatusBadge`, `Empty`, `Pagination` (ui.tsx), `pageOf`/`pageHref` (`src/lib/paging.ts`), `Modal`, `ModalClose`, `Dropdown`, các biểu tượng trong icons.tsx, `OrderCard`, `OrderRowActions`, `CancelOrder`, `RiskTags`, `RowsEditor`, `MoneyInput`, `SideNav`, `BottomNav`.
  - Thành phần landing trong `src/components/landing/`: `HangTag`, `WovenLabel`, `PromiseRow`, `StickyOrderBar`; nội dung cam kết, 3 bước đặt hàng và câu hỏi thường gặp lấy từ `SHOP_FACTS`, `ORDER_STEPS`, `FAQ` trong `src/lib/product-display.ts`; form đặt hàng `src/components/order-form.tsx`; ô ảnh `src/components/image-upload.tsx`.
  - Nhãn và màu trạng thái đơn lấy từ `src/lib/order-status.ts`.
- **Trạng thái bắt buộc** cho mỗi thành phần tương tác:
  - bình thường, rê chuột, tập trung bằng bàn phím (vòng sáng cobalt);
  - đang chọn (nền cobalt hoặc `aria-current`), vô hiệu (mờ 50% hoặc nền giấy);
  - đang tải (chữ "Đang tải..." hoặc biểu tượng xoay);
  - lỗi (dải đỏ kèm lời giải thích cách sửa), trống (khung nét đứt kèm câu hướng dẫn việc tiếp theo).
- **Mốc màn hình:**
  - dưới 640px: một cột, thẻ thay bảng, thanh dính đáy;
  - `sm` 640px: lưới 2 cột cho form;
  - `md` 768px: trang sản phẩm landing chia 2 cột; `lg` 1024px: admin có thanh bên; `xl` 1280px: danh sách đơn đổi từ thẻ sang bảng;
  - `lg` 1024px: form nằm cạnh bảng, lưới 2 cột cho thẻ đơn.
- **Chữ hiển thị:**
  - tiếng Việt thuần, giọng thân thiện và ngắn, xưng "shop", gọi khách là "bạn";
  - chỉ viết hoa chữ đầu câu, không viết hoa cả câu;
  - ngày giờ dạng `14/12/2026`, `16:08`, múi giờ Asia/Ho_Chi_Minh;
  - tiền dạng `189.000đ`, rút gọn trong ô số liệu dạng `8,4tr`, `827k`.
