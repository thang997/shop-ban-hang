import { Suspense } from "react";
import { createProduct, toggleProduct, updateProductImage } from "@/app/admin/actions";
import { ImageUpload } from "@/components/image-upload";
import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { formatVnd } from "@/lib/format";
import { isStorageConfigured } from "@/lib/storage";

export default function ProductsPage({ searchParams }: PageProps<"/admin/san-pham">) {
  return (
    <Suspense fallback={<p className="text-zinc-500">Đang tải...</p>}>
      <Products searchParams={searchParams} />
    </Suspense>
  );
}

async function Products({ searchParams }: { searchParams: PageProps<"/admin/san-pham">["searchParams"] }) {
  await requireAdmin();
  const { loi } = await searchParams;
  const products = await db.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { packages: { orderBy: { sortOrder: "asc" } } },
  });
  const canUpload = isStorageConfigured();
  const categories = [...new Set(products.map((p) => p.category).filter((c): c is string => !!c))];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Sản phẩm</h1>

      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left">
            <tr>
              <th className="p-3">Ảnh</th>
              <th className="p-3">Tên</th>
              <th className="p-3">Link landing</th>
              <th className="p-3">Gói bán</th>
              <th className="p-3 text-right">Giá vốn</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className={`border-t ${p.isActive ? "" : "opacity-50"}`}>
                <td className="p-3">
                  {canUpload ? (
                    <form action={updateProductImage} className="space-y-1">
                      <input type="hidden" name="id" value={p.id} />
                      <ImageUpload name="imageUrl" defaultValue={p.imageUrl ?? ""} />
                      <button className="text-xs text-blue-700 underline">Lưu ảnh</button>
                    </form>
                  ) : p.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.imageUrl} alt="" className="h-14 w-14 rounded object-cover" />
                  ) : null}
                </td>
                <td className="p-3">
                  <p className="font-medium">{p.name}</p>
                  {p.category && <p className="text-xs text-zinc-500">{p.category}</p>}
                  {p.sizes.length > 0 && (
                    <p className="text-xs text-zinc-500">Size: {p.sizes.map((z) => z.split("|")[0].trim()).join(", ")}</p>
                  )}
                </td>
                <td className="p-3 font-mono text-xs">
                  <a href={`/sp/${p.slug}`} target="_blank" rel="noreferrer" className="text-blue-700 underline">
                    /sp/{p.slug}
                  </a>
                </td>
                <td className="p-3">
                  {p.packages.map((k) => (
                    <div key={k.id}>
                      {k.label} ({k.quantity} sp) – {formatVnd(k.price)}
                      {k.compareAtPrice ? <s className="ml-1 text-zinc-400">{formatVnd(k.compareAtPrice)}</s> : null}
                    </div>
                  ))}
                </td>
                <td className="p-3 text-right">{formatVnd(p.costPrice)}</td>
                <td className="p-3">
                  <form action={toggleProduct}>
                    <input type="hidden" name="id" value={p.id} />
                    <button className="btn-outline">{p.isActive ? "Ẩn" : "Hiện"}</button>
                  </form>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-zinc-500">
                  Chưa có sản phẩm
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <section className="max-w-2xl rounded-lg border bg-white p-4">
        <h2 className="mb-3 font-semibold">Thêm sản phẩm</h2>
        {typeof loi === "string" && <p className="mb-3 rounded bg-rose-50 p-2 text-sm text-rose-700">{loi}</p>}
        <form action={createProduct} className="space-y-3 text-sm">
          <label className="block">
            Tên sản phẩm *
            <input name="name" required className="admin-input mt-1" />
          </label>
          <label className="block">
            Đường dẫn (để trống sẽ tự tạo từ tên)
            <input name="slug" placeholder="vay-ky-lan-be-gai" className="admin-input mt-1" />
          </label>
          <div className="block">
            Ảnh sản phẩm
            <div className="mt-1">
              {canUpload ? (
                <ImageUpload name="imageUrl" />
              ) : (
                <>
                  <input name="imageUrl" placeholder="https://... (dán link ảnh)" className="admin-input" />
                  <p className="mt-1 text-xs text-zinc-500">
                    Chưa cấu hình R2 (S3_* trong biến môi trường) nên tạm dán link ảnh.
                  </p>
                </>
              )}
            </div>
          </div>
          <label className="block">
            Giá vốn / 1 sản phẩm (đ)
            <input name="costPrice" inputMode="numeric" className="admin-input mt-1" />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              Câu giới thiệu ngắn (hiện dưới tên)
              <input name="tagline" placeholder="Cotton mềm, mặc cả ngày không bí" className="admin-input mt-1" />
            </label>
            <label className="block">
              Nhóm hàng
              <input name="category" list="nhom-hang" placeholder="Bé gái" className="admin-input mt-1" />
              <datalist id="nhom-hang">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </label>
          </div>
          <label className="block">
            Điểm nổi bật — mỗi dòng 1 ý
            <textarea
              name="highlights"
              rows={3}
              placeholder={"100% cotton, không xù lông\nCo giãn 4 chiều\nCúc bấm tiện thay tã"}
              className="admin-input mt-1"
            />
          </label>
          <label className="block">
            Size cho khách chọn — mỗi dòng: <code>Size | tuổi | chiều cao</code> (bỏ trống nếu không có size)
            <textarea
              name="sizes"
              rows={4}
              placeholder={"S | 1-2 tuổi | 80-90cm\nM | 2-3 tuổi | 90-100cm\nL | 3-4 tuổi | 100-110cm"}
              className="admin-input mt-1 font-mono"
            />
          </label>
          <label className="block">
            Mô tả chi tiết
            <textarea name="description" rows={5} className="admin-input mt-1" />
          </label>
          <label className="block">
            Gói bán * — mỗi dòng: <code>Tên gói | số sản phẩm | giá | giá gốc (tuỳ chọn)</code>
            <textarea
              name="packages"
              rows={3}
              required
              defaultValue={"1 bộ | 1 | 189000 | 239000\nCombo 2 bộ | 2 | 349000 | 478000"}
              className="admin-input mt-1 font-mono"
            />
          </label>
          <button className="btn">Thêm sản phẩm</button>
        </form>
      </section>
    </div>
  );
}
