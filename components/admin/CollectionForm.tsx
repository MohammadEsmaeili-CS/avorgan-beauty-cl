"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

type Props = {
  products: { id: string; name: string }[];
  initial?: {
    id?: string;
    name: string;
    description: string;
    image: string;
    isActive: boolean;
    sortOrder: number;
    productIds: string[];
  };
};

export function CollectionForm({ products, initial }: Props) {
  const router = useRouter();
  const isEdit = !!initial?.id;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState(initial?.name || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [image, setImage] = useState(initial?.image || "");
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0));
  const [selected, setSelected] = useState<string[]>(initial?.productIds || []);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const url = isEdit
        ? `/api/admin/collections/${initial!.id}`
        : "/api/admin/collections";
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          image: image || null,
          isActive,
          sortOrder: parseInt(sortOrder, 10) || 0,
          productIds: selected,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "خطا");
        setLoading(false);
        return;
      }
      router.push("/admin/collections");
      router.refresh();
    } catch {
      setError("خطای شبکه");
      setLoading(false);
    }
  };

  const input =
    "w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-3 text-[#F5F0EB] outline-none focus:border-[#D4AF7A]/50";

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
      <div>
        <label className="mb-1.5 block text-sm text-[#8A8279]">نام مجموعه *</label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={input}
          placeholder="مثال: رنگ‌های پودر دیپ"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm text-[#8A8279]">توضیحات</label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={input}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">آدرس تصویر (اختیاری)</label>
          <input
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className={input}
            dir="ltr"
            placeholder="/uploads/..."
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">ترتیب نمایش</label>
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className={input}
            dir="ltr"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-[#F5F0EB]">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 rounded accent-[#D4AF7A]"
        />
        فعال (نمایش در سایت)
      </label>

      <div>
        <label className="mb-2 block text-sm text-[#8A8279]">
          محصولات این مجموعه ({selected.length} انتخاب‌شده)
        </label>
        <div className="max-h-64 space-y-1 overflow-y-auto rounded-xl border border-[#D4AF7A]/15 p-3">
          {products.length === 0 ? (
            <p className="text-sm text-[#8A8279]">محصولی ثبت نشده</p>
          ) : (
            products.map((p) => (
              <label
                key={p.id}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-[#F5F0EB] hover:bg-[#1A1715]"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(p.id)}
                  onChange={() => toggle(p.id)}
                  className="accent-[#D4AF7A]"
                />
                {p.name}
              </label>
            ))
          )}
        </div>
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
          {isEdit ? "ذخیره" : "ایجاد مجموعه"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/collections")}
          className="rounded-full border border-[#D4AF7A]/30 px-6 py-3 text-sm text-[#8A8279]"
        >
          انصراف
        </button>
      </div>
    </form>
  );
}
