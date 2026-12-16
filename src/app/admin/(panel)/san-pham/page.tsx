import { Suspense } from "react";
import {
  createProduct,
  toggleProduct,
  updateProductImage,
} from "@/app/admin/actions";
import { Dropdown } from "@/components/admin/dropdown";
import {
  EyeCloseIcon,
  EyeIcon,
  GlobeIcon,
  PlusIcon,
  UploadIcon,
  VerticalDotsIcon,
} from "@/components/admin/icons";
import { Modal, ModalClose } from "@/components/admin/modal";
import { MoneyInput } from "@/components/admin/money-input";
import { RowsEditor } from "@/components/admin/rows-editor";
import {
  Empty,
  PageHeader,
  Pagination,
  TableCard,
  pageOf,
} from "@/components/admin/ui";
import { ImageUpload } from "@/components/image-upload";
import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { formatVnd } from "@/lib/format";
import { isStorageConfigured } from "@/lib/storage";

const PER_PAGE = 20;

export default function ProductsPage({
  searchParams,
}: PageProps<"/admin/san-pham">) {
  return (
    <Suspense fallback={<p className="text-ink-soft">Đang tải sản phẩm...</p>}>
      <Products searchParams={searchParams} />
    </Suspense>
  );
}

async function Products({
  searchParams,
}: {
  searchParams: PageProps<"/admin/san-pham">["searchParams"];
}) {
  await requireAdmin();
  const { loi, trang } = await searchParams;
  const [total, categoryRows] = await Promise.all([
    db.product.count(),
    db.product.findMany({
      where: { category: { not: null } },
      distinct: ["category"],
      select: { category: true },
      orderBy: { category: "asc" },
    }),
  ]);
  const { page, pages, skip, take } = pageOf(trang, total, PER_PAGE);
  const products = await db.product.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    skip,
    take,
    include: { packages: { orderBy: { sortOrder: "asc" } } },
  });
  const canUpload = isStorageConfigured();
  const categories = categoryRows
    .map((r) => r.category)
    .filter((c): c is string => !!c);

  type P = (typeof products)[number];
  const rowMenu = (p: P) => (
    <Dropdown
      label={`Thao tác ${p.name}`}
      trigger={<VerticalDotsIcon aria-hidden className="size-5" />}
      triggerClassName="btn-ghost btn-icon size-8 text-gray-500"
    >
      <a
        href={`/sp/${p.slug}`}
        target="_blank"
        rel="noreferrer"
        className="dropdown-item"
      >
        <GlobeIcon aria-hidden />
        Xem trang bán
      </a>
      <Modal
        trigger={
          <>
            <UploadIcon aria-hidden />
            Đổi ảnh
          </>
        }
        triggerClassName="dropdown-item"
        title="Đổi ảnh sản phẩm"
        description={p.name}
        size="sm"
      >
        <form action={updateProductImage} className="space-y-5">
          <input type="hidden" name="id" value={p.id} />
          {canUpload ? (
            <ImageUpload name="imageUrl" defaultValue={p.imageUrl ?? ""} />
          ) : (
            <label className="field">
              Link ảnh
              <input
                name="imageUrl"
                type="url"
                defaultValue={p.imageUrl ?? ""}
                placeholder="https://..."
                className="admin-input"
              />
              <span className="field-hint">
                Chưa cấu hình kho ảnh R2 nên tạm dán link ảnh.
              </span>
            </label>
          )}
          <div className="flex justify-end gap-3">
            <ModalClose />
            <button className="btn">Lưu ảnh</button>
          </div>
        </form>
      </Modal>
      <form action={toggleProduct}>
        <input type="hidden" name="id" value={p.id} />
        <button className="dropdown-item">
          {p.isActive ? <EyeCloseIcon aria-hidden /> : <EyeIcon aria-hidden />}
          {p.isActive ? "Ẩn khỏi trang bán" : "Hiện lại"}
        </button>
      </form>
    </Dropdown>
  );

  const addProduct = (
    <Modal
      trigger={
        <>
          <PlusIcon aria-hidden className="size-5" />
          Thêm sản phẩm
        </>
      }
      title="Thêm sản phẩm"
      description="Điền thông tin, gói bán và size. Sản phẩm hiện ngay trên trang bán hàng."
      size="lg"
    >
      <form action={createProduct} className="space-y-6">
        <FormGroup title="Thông tin chính">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field sm:col-span-2">
              Tên sản phẩm
              <input
                name="name"
                required
                placeholder="Váy tutu kỳ lân cho bé gái"
                className="admin-input"
              />
            </label>
            <label className="field">
              Nhóm hàng
              <input
                name="category"
                list="nhom-hang"
                placeholder="Bé gái"
                className="admin-input"
              />
              <datalist id="nhom-hang">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              <span className="field-hint">
                Khách lọc theo nhóm này trên trang chủ
              </span>
            </label>
            <label className="field">
              Giá vốn 1 sản phẩm
              <MoneyInput name="costPrice" placeholder="95000" />
              <span className="field-hint">
                Dùng để tính lãi gộp, khách không thấy
              </span>
            </label>
            <label className="field sm:col-span-2">
              Câu giới thiệu ngắn
              <input
                name="tagline"
                placeholder="Cotton mềm, mặc cả ngày không bí"
                className="admin-input"
              />
              <span className="field-hint">Hiện ngay dưới tên sản phẩm</span>
            </label>
            <label className="field sm:col-span-2">
              Đường dẫn
              <span className="flex items-stretch">
                <span className="flex items-center rounded-l-lg border border-r-0 border-line bg-gray-50 px-3 text-sm text-ink-soft">
                  /sp/
                </span>
                <input
                  name="slug"
                  placeholder="vay-tutu-ky-lan"
                  className="admin-input rounded-l-none"
                />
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
              <input
                name="imageUrl"
                type="url"
                placeholder="https://..."
                className="admin-input"
              />
              <span className="field-hint">
                Chưa cấu hình kho ảnh R2 nên tạm dán link ảnh.
              </span>
            </label>
          )}
        </FormGroup>

        <FormGroup
          title="Gói bán"
          hint="Giá gốc để trống nếu không giảm giá. Khách thấy giá gốc gạch ngang và % tiết kiệm."
        >
          <RowsEditor
            name="packages"
            addLabel="Thêm gói"
            minRows={1}
            initial={[
              ["1 bộ", "1", "189000", "239000"],
              ["Combo 2 bộ", "2", "349000", "478000"],
            ]}
            columns={[
              {
                key: "label",
                label: "Tên gói",
                placeholder: "Combo 2 bộ",
                required: true,
              },
              {
                key: "qty",
                label: "Số sản phẩm",
                kind: "number",
                placeholder: "1",
                width: "7rem",
              },
              {
                key: "price",
                label: "Giá bán",
                kind: "money",
                placeholder: "189000",
                width: "9rem",
                required: true,
              },
              {
                key: "compare",
                label: "Giá gốc",
                kind: "money",
                placeholder: "239000",
                width: "9rem",
              },
            ]}
          />
        </FormGroup>

        <FormGroup
          title="Size"
          hint="Khách bắt buộc chọn size khi đặt. Bỏ trống hết nếu sản phẩm không có size."
        >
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
                placeholder={
                  "100% cotton, không xù lông\nCo giãn 4 chiều\nCúc bấm tiện thay tã"
                }
                className="admin-input"
              />
              <span className="field-hint">
                Mỗi dòng một ý, hiện thành danh sách có dấu tích
              </span>
            </label>
            <label className="field">
              Mô tả chi tiết
              <textarea name="description" rows={5} className="admin-input" />
            </label>
          </div>
        </FormGroup>

        <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
          <ModalClose />
          <button className="btn">Lưu sản phẩm</button>
        </div>
      </form>
    </Modal>
  );

  return (
    <div className="mx-auto max-w-(--breakpoint-2xl)">
      <PageHeader title="Sản phẩm" count={total} />
      {typeof loi === "string" && (
        <p role="alert" className="alert-error mb-4">
          {loi}
        </p>
      )}

      <TableCard
        title="Danh sách sản phẩm"
        description="Sản phẩm đang ẩn không hiện trên trang bán hàng."
        actions={addProduct}
      >
        {products.length === 0 ? (
          <div className="border-t border-gray-100 p-5">
            <Empty>Chưa có sản phẩm. Bấm Thêm sản phẩm để bắt đầu.</Empty>
          </div>
        ) : (
          <>
            {/* điện thoại: danh sách gọn */}
            <ul className="divide-y divide-gray-100 border-t border-gray-100 md:hidden">
              {products.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="size-12.5 shrink-0 overflow-hidden rounded-md bg-gray-100">
                    {p.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.imageUrl}
                        alt=""
                        className={`size-full object-cover ${p.isActive ? "" : "grayscale"}`}
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ink">{p.name}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-ink-soft">
                      <span
                        className={`badge ${p.isActive ? "badge-success" : "badge-light"}`}
                      >
                        {p.isActive ? "Đang bán" : "Đang ẩn"}
                      </span>
                      {p.packages[0] && (
                        <span className="tabular-nums">
                          từ{" "}
                          {formatVnd(
                            Math.min(...p.packages.map((k) => k.price)),
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                  {rowMenu(p)}
                </li>
              ))}
            </ul>
            <table className="data-table hidden min-w-[820px] md:table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Gói bán</th>
                  <th className="text-right">Giá vốn</th>
                  <th>Size</th>
                  <th>Trạng thái</th>
                  <th className="text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="size-12.5 shrink-0 overflow-hidden rounded-md bg-gray-100">
                          {p.imageUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={p.imageUrl}
                              alt=""
                              className={`size-full object-cover ${p.isActive ? "" : "grayscale"}`}
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-ink">{p.name}</p>
                          {p.category && (
                            <span className="text-xs text-ink-soft">
                              {p.category}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <ul className="space-y-0.5 text-xs">
                        {p.packages.map((k) => (
                          <li key={k.id} className="whitespace-nowrap">
                            <span className="text-ink-soft">{k.label}</span> ·{" "}
                            <b className="font-medium text-ink tabular-nums">
                              {formatVnd(k.price)}
                            </b>
                            {k.compareAtPrice ? (
                              <s className="ml-1 text-ink-soft tabular-nums">
                                {formatVnd(k.compareAtPrice)}
                              </s>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="text-right text-ink-soft tabular-nums">
                      {formatVnd(p.costPrice)}
                    </td>
                    <td className="text-xs text-ink-soft">
                      {p.sizes.map((z) => z.split("|")[0].trim()).join(", ") ||
                        "—"}
                    </td>
                    <td>
                      <span
                        className={`badge ${p.isActive ? "badge-success" : "badge-light"}`}
                      >
                        {p.isActive ? "Đang bán" : "Đang ẩn"}
                      </span>
                    </td>
                    <td className="text-right">{rowMenu(p)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination
              page={page}
              pages={pages}
              total={total}
              perPage={PER_PAGE}
              href={(n) => (n > 1 ? `/admin/san-pham?trang=${n}` : "/admin/san-pham")}
              unit="sản phẩm"
            />
          </>
        )}
      </TableCard>
    </div>
  );
}

function FormGroup({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  const id = `nhom-${title.length}-${title.charCodeAt(0)}`;
  return (
    <div
      role="group"
      aria-labelledby={id}
      className="space-y-4 border-t border-gray-100 pt-6 first:border-t-0 first:pt-0"
    >
      <div>
        <p id={id} className="text-base font-semibold text-ink">
          {title}
        </p>
        {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
      </div>
      <div>{children}</div>
    </div>
  );
}
