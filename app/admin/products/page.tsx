"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice, cn } from "@/lib/utils";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";

type Product = {
  id: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  category?: { name: string } | null;
};

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    fetch("/api/admin/products")
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/admin");
          return;
        }
        const data = await r.json();
        setProducts(data.products || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`محصول «${name}» حذف شود؟`)) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (res.ok) load();
      else {
        const data = await res.json();
        alert(data.error || "خطا در حذف");
      }
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#F5F0EB]">محصولات</h1>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#D4AF7A] px-5 py-2.5 text-sm font-semibold text-[#0F0D0C] hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          محصول جدید
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF7A]/20 py-16 text-center text-[#8A8279]">
          هنوز محصولی ثبت نشده.
          <br />
          <Link href="/admin/products/new" className="mt-2 inline-block text-[#D4AF7A] hover:underline">
            اولین محصول را اضافه کنید
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#D4AF7A]/15">
          <table className="w-full min-w-[640px] text-right text-sm">
            <thead className="bg-[#1A1715] text-[#8A8279]">
              <tr>
                <th className="px-4 py-3 font-medium">نام</th>
                <th className="px-4 py-3 font-medium">قیمت</th>
                <th className="px-4 py-3 font-medium">موجودی</th>
                <th className="px-4 py-3 font-medium">وضعیت</th>
                <th className="px-4 py-3 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr
                  key={p.id}
                  className="border-t border-[#D4AF7A]/10 hover:bg-[#1A1715]/40"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#F5F0EB]">{p.name}</p>
                    {p.category && (
                      <p className="text-xs text-[#8A8279]">{p.category.name}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[#D4AF7A]">
                    {formatPrice(p.price)}
                    {p.compareAtPrice && p.compareAtPrice > p.price && (
                      <span className="mr-2 text-xs text-[#8A8279] line-through">
                        {formatPrice(p.compareAtPrice)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        p.stock <= 0
                          ? "text-red-400"
                          : p.stock < 10
                            ? "text-amber-400"
                            : "text-emerald-400"
                      )}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs",
                        p.isActive
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-red-500/15 text-red-400"
                      )}
                    >
                      {p.isActive ? "فعال" : "غیرفعال"}
                    </span>
                    {p.isFeatured && (
                      <span className="mr-1 rounded-full bg-[#D4AF7A]/15 px-2.5 py-0.5 text-xs text-[#D4AF7A]">
                        ویژه
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8A8279] hover:bg-[#D4AF7A]/15 hover:text-[#D4AF7A]"
                        title="ویرایش"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(p.id, p.name)}
                        disabled={deleting === p.id}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8A8279] hover:bg-red-900/30 hover:text-red-400 disabled:opacity-50"
                        title="حذف"
                      >
                        {deleting === p.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
