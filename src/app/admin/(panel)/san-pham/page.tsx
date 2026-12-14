import { ExternalLink, Eye, EyeOff, Plus } from "lucide-react";
import { Suspense } from "react";
import { createProduct, toggleProduct, updateProductImage } from "@/app/admin/actions";
import { RowsEditor } from "@/components/admin/rows-editor";
import { ImageUpload } from "@/components/image-upload";
import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { formatVnd } from "@/lib/format";
import { isStorageConfigured } from "@/lib/storage";

export default function ProductsPage({ searchParams }: PageProps<"/admin/san-pham">) {
  return (
    <Suspense fallback={<p className="text-ink-soft">Đang tải sản phẩm...</p>}>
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
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl leading-none font-bold">
          Sản phẩm <span className="text-lg font-semibold text-ink-soft tabular-nums">{products.length}</span>
        </h1>
        <a href="#them" className="btn">
          <Plus aria-hidden className="size-4" />
          Thêm sản phẩm
        </a>
      </div>

      {products.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-ink/12 px-4 py-8 text-center text-sm text-ink-soft">
          Chưa có sản phẩm. Thêm sản phẩm đầu tiên ở form bên dưới.
        </p>
      ) : (
        <ul className="divide-y divide-ink/6 overflow-hidden rounded-2xl bg-white ring-1 ring-ink/6">
          {products.map((p) => (
            <li key={p.id} className={`flex gap-3 p-3 sm:gap-4 sm:p-4 ${p.isActive ? "" : "bg-paper/70"}`}>
              {canUpload ? (
                <form action={updateProductImage} className="flex shrink-0 flex-col items-center gap-1">
                  <input type="hidden" name="id" value={p.id} />
                  <ImageUpload name="imageUrl" defaultValue={p.imageUrl ?? ""} compact />
                  <button className="text-[11px] font-medium text-cobalt hover:underline">Lưu ảnh</button>
                </form>
              ) : p.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.imageUrl} alt="" className={`size-16 shrink-0 rounded-xl object-cover ${p.isActive ? "" : "grayscale"}`} />
              ) : (
                <div className="size-16 shrink-0 rounded-xl bg-paper" />
              )}

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="font-semibold">{p.name}</p>
                  {!p.isActive && <span className="rounded-full bg-ink/8 px-2 py-0.5 text-xs text-ink-soft">Đang ẩn</span>}
                  {p.category && <span className="rounded-full bg-sun-soft px-2 py-0.5 text-xs text-ink">{p.category}</span>}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {p.packages.map((k) => (
                    <span key={k.id} className="rounded-lg bg-paper px-2 py-1 text-xs">
                      {k.label} · <b className="font-semibold tabular-nums">{formatVnd(k.price)}</b>
                      {k.compareAtPrice ? <s className="ml-1 text-ink-soft tabular-nums">{formatVnd(k.compareAtPrice)}</s> : null}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-ink-soft">
                  Giá vốn <span className="tabular-nums">{formatVnd(p.costPrice)}</span>
                  {p.sizes.length > 0 && <> · Size {p.sizes.map((z) => z.split("|")[0].trim()).join(", ")}</>}
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-start">
                <a
                  href={`/sp/${p.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline btn-sm"
                  aria-label={`Xem trang bán ${p.name}`}
                >
                  <ExternalLink aria-hidden className="size-3.5" />
                  <span className="hidden sm:inline">Xem trang</span>
                </a>
                <form action={toggleProduct}>
                  <input type="hidden" name="id" value={p.id} />
                  <button className="btn-outline btn-sm" aria-label={`${p.isActive ? "Ẩn" : "Hiện"} ${p.name}`}>
                    {p.isActive ? <EyeOff aria-hidden className="size-3.5" /> : <Eye aria-hidden className="size-3.5" />}
                    <span className="hidden sm:inline">{p.isActive ? "Ẩn" : "Hiện"}</span>
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      <section id="them" className="panel scroll-mt-20" aria-labelledby="them-tieu-de">
        <h2 id="them-tieu-de" className="font-display text-2xl font-bold">
          Thêm sản phẩm
        </h2>
        {typeof loi === "string" && (
          <p className="mt-3 rounded-xl bg-tomato/10 px-4 py-3 text-sm font-medium text-tomato">{loi}</p>
        )}

        <form action={createProduct} className="mt-5 space-y-8">
          <FormGroup title="Thông tin chính">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="field sm:col-span-2">
                Tên sản phẩm
                <input name="name" required placeholder="Váy tutu kỳ lân cho bé gái" className="admin-input" />
              </label>
              <label className="field">
                Nhóm hàng
                <input name="category" list="nhom-hang" placeholder="Bé gái" className="admin-input" />
                <datalist id="nhom-hang">
                  {categories.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
                <span className="field-hint">Khách lọc theo nhóm này trên trang chủ</span>
              </label>
              <label className="field">
                Giá vốn 1 sản phẩm
                <span className="relative">
                  <input name="costPrice" inputMode="numeric" placeholder="95000" className="admin-input pr-8 text-right tabular-nums" />
                  <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-ink-soft">đ</span>
                </span>
                <span className="field-hint">Dùng để tính lãi gộp, khách không thấy</span>
              </label>
              <label className="field sm:col-span-2">
                Câu giới thiệu ngắn
                <input name="tagline" placeholder="Cotton mềm, mặc cả ngày không bí" className="admin-input" />
                <span className="field-hint">Hiện ngay dưới tên sản phẩm</span>
              </label>
              <label className="field sm:col-span-2">
                Đường dẫn
                <span className="flex items-stretch">
                  <span className="flex items-center rounded-l-xl border border-r-0 border-ink/15 bg-paper px-3 text-sm text-ink-soft">
                    /sp/
                  </span>
                  <input name="slug" placeholder="vay-tutu-ky-lan" className="admin-input rounded-l-none" />
                </span>
                <span className="field-hint">Để trống sẽ tự tạo từ tên</span>
              </label>
            </div>
          </FormGroup>

          <FormGroup title="Ảnh">
            {canUpload ? (
              <ImageUpload name="imageUrl" />
            ) : (
              <label className="field">
                Link ảnh
                <input name="imageUrl" type="url" placeholder="https://..." className="admin-input" />
                <span className="field-hint">Chưa cấu hình kho ảnh R2 nên tạm dán link ảnh.</span>
              </label>
            )}
          </FormGroup>

          <FormGroup title="Gói bán" hint="Giá gốc để trống nếu không giảm giá. Khách thấy giá gốc gạch ngang và % tiết kiệm.">
            <RowsEditor
              name="packages"
              addLabel="Thêm gói"
              minRows={1}
              initial={[
                ["1 bộ", "1", "189000", "239000"],
                ["Combo 2 bộ", "2", "349000", "478000"],
              ]}
              columns={[
                { key: "label", label: "Tên gói", placeholder: "Combo 2 bộ", required: true },
                { key: "qty", label: "Số sản phẩm", kind: "number", placeholder: "1", width: "7rem" },
                { key: "price", label: "Giá bán", kind: "money", placeholder: "189000", width: "9rem", required: true },
                { key: "compare", label: "Giá gốc", kind: "money", placeholder: "239000", width: "9rem" },
              ]}
            />
          </FormGroup>

          <FormGroup title="Size" hint="Khách bắt buộc chọn size khi đặt. Bỏ trống hết nếu sản phẩm không có size.">
            <RowsEditor
              name="sizes"
              addLabel="Thêm size"
              initial={[
                ["S", "1-2 tuổi", "80-90cm"],
                ["M", "2-3 tuổi", "90-100cm"],
                ["L", "3-4 tuổi", "100-110cm"],
              ]}
              columns={[
                { key: "code", label: "Size", placeholder: "M", width: "6rem" },
                { key: "age", label: "Độ tuổi", placeholder: "2-3 tuổi" },
                { key: "height", label: "Chiều cao", placeholder: "90-100cm" },
              ]}
            />
          </FormGroup>

          <FormGroup title="Nội dung">
            <div className="space-y-4">
              <label className="field">
                Điểm nổi bật
                <textarea
                  name="highlights"
                  rows={3}
                  placeholder={"100% cotton, không xù lông\nCo giãn 4 chiều\nCúc bấm tiện thay tã"}
                  className="admin-input"
                />
                <span className="field-hint">Mỗi dòng một ý, hiện thành danh sách có dấu tích</span>
              </label>
              <label className="field">
                Mô tả chi tiết
                <textarea name="description" rows={5} className="admin-input" />
              </label>
            </div>
          </FormGroup>

          <div className="flex justify-end border-t border-ink/8 pt-5">
            <button className="btn h-11 px-6">Lưu sản phẩm</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function FormGroup({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  const id = `nhom-${title.length}-${title.charCodeAt(0)}`;
  return (
    <div role="group" aria-labelledby={id} className="grid gap-4 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-8">
      <div>
        <p id={id} className="font-semibold">
          {title}
        </p>
        {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
      </div>
      <div>{children}</div>
    </div>
  );
}
