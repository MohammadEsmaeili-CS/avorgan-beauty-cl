"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    password2: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.password2) {
      setError("رمز عبور و تکرار آن یکسان نیست");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "خطا در ثبت‌نام");
        setLoading(false);
        return;
      }
      router.push("/account");
      router.refresh();
    } catch {
      setError("خطای شبکه");
      setLoading(false);
    }
  };

  const input =
    "w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-3 text-[#F5F0EB] outline-none focus:border-[#D4AF7A]/50";

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-2 text-center text-2xl font-bold text-[#F5F0EB]">
        ساخت حساب کاربری
      </h1>
      <p className="mb-8 text-center text-sm text-[#8A8279]">
        برای پیگیری سفارش‌ها حساب بسازید
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">نام و نام خانوادگی *</label>
          <input name="name" required value={form.name} onChange={handleChange} className={input} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">ایمیل *</label>
          <input
            name="email"
            type="email"
            required
            value={form.email}
            onChange={handleChange}
            className={input}
            dir="ltr"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">موبایل</label>
          <input
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            className={input}
            placeholder="0912xxxxxxx"
            dir="ltr"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">رمز عبور *</label>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={handleChange}
            className={input}
            dir="ltr"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">تکرار رمز عبور *</label>
          <input
            name="password2"
            type="password"
            required
            minLength={6}
            value={form.password2}
            onChange={handleChange}
            className={input}
            dir="ltr"
          />
        </div>

        {error && (
          <p className="rounded-xl border border-red-500/30 bg-red-900/20 px-4 py-2 text-sm text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D4AF7A] py-3.5 text-sm font-semibold text-[#0F0D0C] hover:opacity-90 disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          ثبت‌نام
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#8A8279]">
        قبلاً حساب دارید؟{" "}
        <Link href="/login" className="text-[#D4AF7A] hover:underline">
          ورود
        </Link>
      </p>
    </div>
  );
}
