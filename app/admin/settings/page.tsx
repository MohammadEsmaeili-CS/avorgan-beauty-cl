"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function AdminSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [contact, setContact] = useState({
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
  });
  const [seo, setSeo] = useState({
    title: "",
    description: "",
    keywords: "",
    ogImage: "",
  });

  useEffect(() => {
    fetch("/api/admin/settings")
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/admin");
          return;
        }
        const data = await r.json();
        if (data.contact) setContact(data.contact);
        if (data.seo) setSeo(data.seo);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact, seo }),
      });
      if (!res.ok) {
        setMsg("خطا در ذخیره");
      } else {
        setMsg("تنظیمات ذخیره شد");
      }
    } catch {
      setMsg("خطای شبکه");
    }
    setSaving(false);
  };

  const input =
    "w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-3.5 text-base text-[#F5F0EB] outline-none focus:border-[#D4AF7A]/50";

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="mb-2 text-2xl font-bold text-[#F5F0EB]">تنظیمات</h1>
      <p className="mb-8 text-sm text-[#8A8279]">
        تماس پشتیبانی و تنظیمات سئو سایت
      </p>

      <form onSubmit={save} className="space-y-10">
        {/* Contact */}
        <section className="space-y-5 rounded-2xl border border-[#D4AF7A]/12 bg-[#1A1715]/40 p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-[#D4AF7A]">اطلاعات تماس</h2>
          <div>
            <label className="mb-1.5 block text-sm text-[#8A8279]">تلفن پشتیبانی</label>
            <input
              value={contact.phone}
              onChange={(e) => setContact((p) => ({ ...p, phone: e.target.value }))}
              className={input}
              dir="ltr"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-[#8A8279]">واتساپ</label>
            <input
              value={contact.whatsapp}
              onChange={(e) => setContact((p) => ({ ...p, whatsapp: e.target.value }))}
              className={input}
              dir="ltr"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-[#8A8279]">ایمیل</label>
            <input
              value={contact.email}
              onChange={(e) => setContact((p) => ({ ...p, email: e.target.value }))}
              className={input}
              dir="ltr"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-[#8A8279]">آدرس</label>
            <textarea
              rows={3}
              value={contact.address}
              onChange={(e) => setContact((p) => ({ ...p, address: e.target.value }))}
              className={input}
            />
          </div>
        </section>

        {/* SEO */}
        <section className="space-y-5 rounded-2xl border border-[#D4AF7A]/12 bg-[#1A1715]/40 p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-[#D4AF7A]">سئو (موتورهای جستجو)</h2>
          <p className="text-xs text-[#8A8279]">
            عنوان و توضیحات پیش‌فرض سایت. برای هر محصول به‌صورت جداگانه از نام و توضیح محصول استفاده می‌شود.
          </p>
          <div>
            <label className="mb-1.5 block text-sm text-[#8A8279]">عنوان سایت (Title)</label>
            <input
              value={seo.title}
              onChange={(e) => setSeo((p) => ({ ...p, title: e.target.value }))}
              className={input}
              placeholder="آوُرگان بیوتی | سیستم حرفه‌ای دیپ پودر"
              maxLength={70}
            />
            <p className="mt-1 text-[11px] text-[#6B645C]">{seo.title.length}/70 کاراکتر</p>
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-[#8A8279]">توضیحات (Meta Description)</label>
            <textarea
              rows={3}
              value={seo.description}
              onChange={(e) => setSeo((p) => ({ ...p, description: e.target.value }))}
              className={input}
              maxLength={160}
            />
            <p className="mt-1 text-[11px] text-[#6B645C]">
              {seo.description.length}/160 کاراکتر
            </p>
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-[#8A8279]">
              کلمات کلیدی (با ویرگول جدا کنید)
            </label>
            <input
              value={seo.keywords}
              onChange={(e) => setSeo((p) => ({ ...p, keywords: e.target.value }))}
              className={input}
              placeholder="دیپ پودر, ناخن, آوُرگان"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-[#8A8279]">
              تصویر اشتراک‌گذاری (Open Graph) — مسیر نسبی یا URL کامل
            </label>
            <input
              value={seo.ogImage}
              onChange={(e) => setSeo((p) => ({ ...p, ogImage: e.target.value }))}
              className={input}
              dir="ltr"
              placeholder="/images/og-default.jpg"
            />
            <p className="mt-1 text-[11px] text-[#6B645C]">
              پیشنهاد: تصویر ۱۲۰۰×۶۳۰ پیکسل
            </p>
          </div>
        </section>

        {msg && <p className="text-sm text-emerald-400">{msg}</p>}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#D4AF7A] px-8 py-3.5 text-sm font-semibold text-[#0F0D0C] hover:opacity-90 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          ذخیره تنظیمات
        </button>
      </form>

      <div className="mt-10 rounded-2xl border border-[#D4AF7A]/10 bg-[#1A1715]/30 p-4 text-xs leading-relaxed text-[#8A8279]">
        <p className="mb-2 font-medium text-[#A89F94]">بعد از استقرار بررسی کنید:</p>
        <ul className="list-inside list-disc space-y-1" dir="ltr">
          <li>/robots.txt</li>
          <li>/sitemap.xml</li>
          <li>Google Search Console → ثبت دامنه و sitemap</li>
        </ul>
        <p className="mt-3">
          در فایل <code className="text-[#D4AF7A]">.env</code> مقدار{" "}
          <code className="text-[#D4AF7A]">NEXT_PUBLIC_SITE_URL</code> را روی دامنه اصلی بگذارید.
        </p>
      </div>
    </div>
  );
}
