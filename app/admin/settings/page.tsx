"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function AdminSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
  });

  useEffect(() => {
    fetch("/api/admin/settings")
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/admin");
          return;
        }
        const data = await r.json();
        if (data.contact) setForm(data.contact);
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
        body: JSON.stringify(form),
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
    <div className="max-w-xl">
      <h1 className="mb-2 text-2xl font-bold text-[#F5F0EB]">تنظیمات تماس</h1>
      <p className="mb-8 text-sm text-[#8A8279]">
        شماره پشتیبانی، واتساپ، ایمیل و آدرس که در صفحه «تماس با ما» نمایش داده می‌شود.
      </p>

      <form onSubmit={save} className="space-y-5">
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">تلفن / موبایل پشتیبانی</label>
          <input
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            className={input}
            dir="ltr"
            placeholder="0912xxxxxxx"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">واتساپ (اختیاری)</label>
          <input
            value={form.whatsapp}
            onChange={(e) => setForm((p) => ({ ...p, whatsapp: e.target.value }))}
            className={input}
            dir="ltr"
            placeholder="0912xxxxxxx"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">ایمیل</label>
          <input
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            className={input}
            dir="ltr"
            placeholder="info@example.com"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">آدرس</label>
          <textarea
            rows={3}
            value={form.address}
            onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
            className={input}
            placeholder="شهر، خیابان، پلاک..."
          />
        </div>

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
    </div>
  );
}
