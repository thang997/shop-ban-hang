// Trang chính sách — bắt buộc có để quảng cáo Meta được duyệt.
// TODO: thay nội dung mẫu bằng chính sách thật của cửa hàng.

import { SHOP_FACTS } from "@/lib/product-display";

export const metadata = { title: "Chính sách cửa hàng" };

export default function PolicyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-10 px-4 py-10 leading-relaxed">
      <section id="doi-tra">
        <h2 className="mb-2 text-xl font-bold">Chính sách đổi trả</h2>
        <p>Khách hàng được kiểm tra hàng khi nhận. {SHOP_FACTS.returns}.</p>
      </section>
      <section id="giao-hang">
        <h2 className="mb-2 text-xl font-bold">Chính sách giao hàng</h2>
        <p>
          {SHOP_FACTS.shipping} qua {SHOP_FACTS.carriers}, thanh toán khi nhận
          hàng (COD). Thời gian giao {SHOP_FACTS.deliveryDays}.
        </p>
      </section>
      <section id="bao-mat">
        <h2 className="mb-2 text-xl font-bold">Chính sách bảo mật</h2>
        <p>
          Thông tin họ tên, số điện thoại, địa chỉ chỉ dùng để giao hàng và chăm
          sóc khách hàng, không chia sẻ cho bên thứ ba ngoài đơn vị vận chuyển.
        </p>
      </section>
    </article>
  );
}
