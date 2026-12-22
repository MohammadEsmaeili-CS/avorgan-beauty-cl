"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Loader2, ExternalLink } from "lucide-react";

type Collection = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  _count: { products: number };
};

export default function AdminCollectionsPage() {
  const router = useRouter();
  const [items, setItems] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    fetch("/api/admin/collections")
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/admin");
          return;
        }
        const data = await r.json();
        setItems(data.collections || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`مجموعه «${name}» حذف شود؟ محصولات حذف نمی‌شوند.`)) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/collections/${id}`, { method: "DELETE" });
      if (res.ok) load();
      else {
        const data = await res.json();
        alert(data.error || "خطا");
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
        <div>
          <h1 className="text-2xl font-bold text-[#F5F0EB]">مجموعه‌ها</h1>
          <p className="mt-1 text-sm text-[#8A8279]">
            صفحه اختصاصی برای خانواده‌های محصول (مثلاً همه رنگ‌های پودر دیپ)
          </p>
        </div>
        <Link
          href="/admin/collections/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#D4AF7A] px-5 py-2.5 text-sm font-semibold text-[#0F0D0C] hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          مجموعه جدید
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF7A]/20 py-16 text-center text-[#8A8279]">
          هنوز مجموعه‌ای نیست.
          <br />
          <Link href="/admin/collections/new" className="mt-2 inline-block text-[#D4AF7A] hover:underline">
            اولین مجموعه را بسازید
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#D4AF7A]/15">
          <table className="w-full min-w-[560px] text-right text-sm">
            <thead className="bg-[#1A1715] text-[#8A8279]">
              <tr>
                <th className="px-4 py-3 font-medium">نام</th>
                <th className="px-4 py-3 font-medium">محصولات</th>
                <th className="px-4 py-3 font-medium">وضعیت</th>
                <th className="px-4 py-3 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id} className="border-t border-[#D4AF7A]/10 hover:bg-[#1A1715]/40">
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#F5F0EB]">{c.name}</p>
                    <p className="text-xs text-[#8A8279]">/collections/{c.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-[#D4AF7A]">{c._count.products}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        c.isActive
                          ? "rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs text-emerald-400"
                          : "rounded-full bg-red-500/15 px-2.5 py-0.5 text-xs text-red-400"
                      }
                    >
                      {c.isActive ? "فعال" : "غیرفعال"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <a
                        href={`/collections/${c.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8A8279] hover:bg-[#D4AF7A]/15 hover:text-[#D4AF7A]"
                        title="مشاهده صفحه"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <Link
                        href={`/admin/collections/${c.id}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8A8279] hover:bg-[#D4AF7A]/15 hover:text-[#D4AF7A]"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(c.id, c.name)}
                        disabled={deleting === c.id}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8A8279] hover:bg-red-900/30 hover:text-red-400 disabled:opacity-50"
                      >
                        {deleting === c.id ? (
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
