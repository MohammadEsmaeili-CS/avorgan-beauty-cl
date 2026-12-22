"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, MessageSquare, Star, Eye, EyeOff, Trash2 } from "lucide-react";

type Review = {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
  product: { id: string; name: string; slug: string } | null;
  user: { id: string; name: string | null; phone: string | null } | null;
};

export default function AdminReviewsPage() {
  const router = useRouter();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = () => {
    fetch("/api/admin/reviews")
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/admin");
          return;
        }
        const d = await r.json();
        setReviews(d.reviews || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [router]);

  const toggle = async (id: string, isApproved: boolean) => {
    setBusyId(id);
    try {
      await fetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isApproved: !isApproved }),
      });
      load();
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("این نظر برای همیشه حذف شود؟")) return;
    setBusyId(id);
    try {
      await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
      setReviews((prev) => prev.filter((r) => r.id !== id));
    } finally {
      setBusyId(null);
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
    <div className="max-w-4xl">
      <div className="mb-6 flex items-center gap-2">
        <MessageSquare className="h-6 w-6 text-[#D4AF7A]" />
        <h1 className="text-xl font-bold text-[#F5F0EB] sm:text-2xl">نظرات مشتریان</h1>
      </div>

      <p className="mb-6 text-sm text-[#8A8279]">
        نظرات نامناسب را مخفی کنید (از سایت برداشته می‌شود) یا برای همیشه حذف کنید.
        مشتری بعد از ثبت نمی‌تواند نظر خود را ویرایش کند.
      </p>

      {reviews.length === 0 ? (
        <p className="rounded-2xl border border-[#D4AF7A]/12 bg-[#1A1715]/40 px-6 py-12 text-center text-[#8A8279]">
          هنوز نظری ثبت نشده است.
        </p>
      ) : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li
              key={r.id}
              className={`rounded-2xl border p-4 sm:p-5 ${
                r.isApproved
                  ? "border-[#D4AF7A]/12 bg-[#1A1715]/40"
                  : "border-red-500/20 bg-red-950/20"
              }`}
            >
              <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-[#F5F0EB]">{r.authorName}</span>
                    <span className="flex text-[#D4AF7A]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < r.rating ? "fill-[#D4AF7A]" : ""
                          }`}
                        />
                      ))}
                    </span>
                    {!r.isApproved && (
                      <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-[11px] text-red-300">
                        مخفی
                      </span>
                    )}
                  </div>
                  {r.product && (
                    <Link
                      href={`/products/${r.product.slug}`}
                      className="mt-1 block text-xs text-[#D4AF7A] hover:underline"
                      target="_blank"
                    >
                      محصول: {r.product.name}
                    </Link>
                  )}
                  {r.user?.phone && (
                    <p className="mt-0.5 text-xs text-[#6B645C]" dir="ltr">
                      {r.user.phone}
                    </p>
                  )}
                </div>
                <span className="text-xs text-[#6B645C]">
                  {new Date(r.createdAt).toLocaleDateString("fa-IR")}
                </span>
              </div>

              <p className="mb-4 text-sm leading-relaxed text-[#A89F94]">{r.comment}</p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => toggle(r.id, r.isApproved)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF7A]/25 px-3 py-1.5 text-xs text-[#D4AF7A] hover:bg-[#D4AF7A]/10 disabled:opacity-50"
                >
                  {r.isApproved ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      مخفی کردن
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      نمایش
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => remove(r.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  حذف
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
