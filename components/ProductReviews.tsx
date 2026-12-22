"use client";

import { useEffect, useState } from "react";
import { Loader2, Star } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

type Review = {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export function ProductReviews({ slug }: { slug: string }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [average, setAverage] = useState(0);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [form, setForm] = useState({
    authorName: "",
    rating: 5,
    comment: "",
  });

  const load = () => {
    fetch(`/api/products/${slug}/reviews`)
      .then((r) => r.json())
      .then((d) => {
        setReviews(d.reviews || []);
        setAverage(d.average || 0);
        setCount(d.count || 0);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [slug]);

  useEffect(() => {
    if (user?.name) {
      setForm((p) => ({ ...p, authorName: user.name || p.authorName }));
    }
  }, [user]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setOk("");
    setSubmitting(true);
    try {
      const res = await fetch(`/api/products/${slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "خطا");
      } else {
        setOk("نظر شما ثبت شد");
        setForm((p) => ({ ...p, comment: "", rating: 5 }));
        load();
      }
    } catch {
      setError("خطای شبکه");
    }
    setSubmitting(false);
  };

  return (
    <section className="mt-16 border-t border-[#D4AF7A]/12 pt-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#F5F0EB] sm:text-2xl">
            نظرات مشتریان
          </h2>
          {count > 0 && (
            <p className="mt-1 flex items-center gap-2 text-sm text-[#8A8279]">
              <span className="flex text-[#D4AF7A]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(average) ? "fill-[#D4AF7A]" : ""
                    }`}
                  />
                ))}
              </span>
              {average} از ۵ · {count} نظر
            </p>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-[#D4AF7A]" />
        </div>
      ) : reviews.length === 0 ? (
        <p className="mb-8 text-[#8A8279]">هنوز نظری ثبت نشده — اولین نفر باشید.</p>
      ) : (
        <ul className="mb-10 space-y-4">
          {reviews.map((r) => (
            <li
              key={r.id}
              className="rounded-2xl border border-[#D4AF7A]/12 bg-[#1A1715]/40 p-4 sm:p-5"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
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
              </div>
              <p className="text-sm leading-relaxed text-[#A89F94]">{r.comment}</p>
              <p className="mt-2 text-xs text-[#6B645C]">
                {new Date(r.createdAt).toLocaleDateString("fa-IR")}
              </p>
            </li>
          ))}
        </ul>
      )}

      <form
        onSubmit={submit}
        className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-5 sm:p-6"
      >
        <h3 className="mb-4 font-medium text-[#F5F0EB]">ثبت نظر</h3>
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm text-[#8A8279]">نام</label>
            <input
              required
              value={form.authorName}
              onChange={(e) => setForm((p) => ({ ...p, authorName: e.target.value }))}
              className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-3 text-[#F5F0EB] outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-[#8A8279]">امتیاز</label>
            <div className="flex gap-1 pt-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, rating: n }))}
                  className="text-[#D4AF7A]"
                  aria-label={`${n} ستاره`}
                >
                  <Star
                    className={`h-7 w-7 ${n <= form.rating ? "fill-[#D4AF7A]" : ""}`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mb-4">
          <label className="mb-1.5 block text-sm text-[#8A8279]">متن نظر</label>
          <textarea
            required
            rows={3}
            value={form.comment}
            onChange={(e) => setForm((p) => ({ ...p, comment: e.target.value }))}
            className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-3 text-[#F5F0EB] outline-none"
            placeholder="تجربه‌تان از این محصول..."
          />
        </div>
        {error && <p className="mb-3 text-sm text-red-400">{error}</p>}
        {ok && <p className="mb-3 text-sm text-emerald-400">{ok}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full bg-[#D4AF7A] px-6 py-3 text-sm font-semibold text-[#0F0D0C] disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          ارسال نظر
        </button>
      </form>
    </section>
  );
}
