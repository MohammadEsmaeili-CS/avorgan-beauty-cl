"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, X, ImagePlus } from "lucide-react";

type Category = { id: string; name: string };
type Collection = { id: string; name: string };

type ProductFormProps = {
  categories: Category[];
  collections?: Collection[];
  initial?: {
    id?: string;
    name: string;
    description: string;
    price: number;
    compareAtPrice: number | null;
    stock: number;
    sku: string;
    features: string[];
    isActive: boolean;
    isFeatured: boolean;
    categoryId: string | null;
    collectionId?: string | null;
    images: string[];
  };
};

export function ProductForm({ categories, collections = [], initial }: ProductFormProps) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const isEdit = !!initial?.id;
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: initial?.name || "",
    description: initial?.description || "",
    price: initial?.price?.toString() || "",
    compareAtPrice: initial?.compareAtPrice?.toString() || "",
    stock: initial?.stock?.toString() || "0",
    sku: initial?.sku || "",
    features: (initial?.features || []).join("\n"),
    isActive: initial?.isActive ?? true,
    isFeatured: initial?.isFeatured ?? false,
    categoryId: initial?.categoryId || "",
    collectionId: initial?.collectionId || "",
  });

  const [images, setImages] = useState<string[]>(initial?.images || []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      setForm((p) => ({
        ...p,
        [name]: (e.target as HTMLInputElement).checked,
      }));
    } else {
      setForm((p) => ({ ...p, [name]: value }));
    }
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError("");
    setUploading(true);

    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body,
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || `خطا در آپلود ${file.name}`);
          break;
        }
        uploaded.push(data.url);
      }
      if (uploaded.length) {
        setImages((prev) => [...prev, ...uploaded]);
      }
    } catch {
      setError("خطای شبکه هنگام آپلود");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removeImage = (url: string) => {
    setImages((prev) => prev.filter((u) => u !== url));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      name: form.name,
      description: form.description,
      price: parseInt(form.price, 10) || 0,
      compareAtPrice: form.compareAtPrice
        ? parseInt(form.compareAtPrice, 10)
        : null,
      stock: parseInt(form.stock, 10) || 0,
      sku: form.sku || null,
      features: form.features,
      isActive: form.isActive,
      isFeatured: form.isFeatured,
      categoryId: form.categoryId || null,
      collectionId: form.collectionId || null,
      images,
    };

    try {
      const url = isEdit
        ? `/api/admin/products/${initial!.id}`
        : "/api/admin/products";
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "خطا در ذخیره");
        setLoading(false);
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("خطای شبکه");
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-3 text-[#F5F0EB] outline-none focus:border-[#D4AF7A]/50";

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
      <div>
        <label className="mb-1.5 block text-sm text-[#8A8279]">نام محصول *</label>
        <input
          name="name"
          required
          value={form.name}
          onChange={handleChange}
          className={inputClass}
          placeholder="مثال: دیپ پودر کلاسیک"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm text-[#8A8279]">توضیحات</label>
        <textarea
          name="description"
          rows={3}
          value={form.description}
          onChange={handleChange}
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">قیمت (تومان) *</label>
          <input
            name="price"
            required
            type="number"
            min={0}
            value={form.price}
            onChange={handleChange}
            className={inputClass}
            dir="ltr"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">قیمت قبل تخفیف</label>
          <input
            name="compareAtPrice"
            type="number"
            min={0}
            value={form.compareAtPrice}
            onChange={handleChange}
            className={inputClass}
            dir="ltr"
            placeholder="اختیاری"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">موجودی *</label>
          <input
            name="stock"
            required
            type="number"
            min={0}
            value={form.stock}
            onChange={handleChange}
            className={inputClass}
            dir="ltr"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">کد کالا (SKU)</label>
          <input
            name="sku"
            value={form.sku}
            onChange={handleChange}
            className={inputClass}
            dir="ltr"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">دسته‌بندی</label>
          <select
            name="categoryId"
            value={form.categoryId}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="">بدون دسته</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm text-[#8A8279]">
          مجموعه اختصاصی (صفحه جدا)
        </label>
        <select
          name="collectionId"
          value={form.collectionId}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="">بدون مجموعه</option>
          {collections.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-[#8A8279]">
          اگر این محصول جزو یک خانواده است (مثل رنگ‌های دیپ)، مجموعه را انتخاب کنید.
        </p>
      </div>

      <div>
        <label className="mb-1.5 block text-sm text-[#8A8279]">
          ویژگی‌ها (هر خط یک مورد)
        </label>
        <textarea
          name="features"
          rows={4}
          value={form.features}
          onChange={handleChange}
          className={inputClass}
          placeholder={"ماندگاری بالا\nبدون UV\nفرمول مقاوم"}
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-[#8A8279]">تصاویر محصول</label>

        {images.length > 0 && (
          <div className="mb-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {images.map((url) => (
              <div
                key={url}
                className="group relative aspect-square overflow-hidden rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(url)}
                  className="absolute top-1.5 left-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white opacity-0 transition group-hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          className="hidden"
          onChange={(e) => handleUpload(e.target.files)}
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#D4AF7A]/35 bg-[#1A1715]/40 px-4 py-8 text-sm text-[#8A8279] transition hover:border-[#D4AF7A]/60 hover:text-[#D4AF7A] disabled:opacity-60"
        >
          {uploading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              در حال آپلود...
            </>
          ) : (
            <>
              <ImagePlus className="h-5 w-5" />
              انتخاب و آپلود تصویر از دستگاه
            </>
          )}
        </button>
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm text-[#F5F0EB]">
          <input
            type="checkbox"
            name="isActive"
            checked={form.isActive}
            onChange={handleChange}
            className="h-4 w-4 rounded accent-[#D4AF7A]"
          />
          فعال (نمایش در فروشگاه)
        </label>
        <label className="flex items-center gap-2 text-sm text-[#F5F0EB]">
          <input
            type="checkbox"
            name="isFeatured"
            checked={form.isFeatured}
            onChange={handleChange}
            className="h-4 w-4 rounded accent-[#D4AF7A]"
          />
          محصول ویژه (صفحه اصلی)
        </label>
      </div>

      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-900/20 px-4 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading || uploading}
          className="inline-flex items-center gap-2 rounded-full bg-[#D4AF7A] px-8 py-3 text-sm font-semibold text-[#0F0D0C] hover:opacity-90 disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {isEdit ? "ذخیره تغییرات" : "ایجاد محصول"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="rounded-full border border-[#D4AF7A]/30 px-6 py-3 text-sm text-[#8A8279] hover:border-[#D4AF7A]/50"
        >
          انصراف
        </button>
      </div>
    </form>
  );
}
