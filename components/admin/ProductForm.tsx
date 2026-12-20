"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

type Category = { id: string; name: string };

type ProductFormProps = {
  categories: Category[];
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
    images: string[];
  };
};

export function ProductForm({ categories, initial }: ProductFormProps) {
  const router = useRouter();
  const isEdit = !!initial?.id;
  const [loading, setLoading] = useState(false);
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
    images: (initial?.images || []).join("\n"),
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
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
      images: form.images
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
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
          <label className="mb-1.5 block text-sm text-[#8A8279]">
            قیمت (تومان) *
          </label>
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
          <label className="mb-1.5 block text-sm text-[#8A8279]">
            قیمت قبل تخفیف
          </label>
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
        <label className="mb-1.5 block text-sm text-[#8A8279]">
          آدرس تصاویر (هر خط یک URL)
        </label>
        <textarea
          name="images"
          rows={2}
          value={form.images}
          onChange={handleChange}
          className={inputClass}
          placeholder="/images/products/example.jpg"
          dir="ltr"
        />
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
          disabled={loading}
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
