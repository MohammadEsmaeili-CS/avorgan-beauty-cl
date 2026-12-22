"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, LogOut, ArrowLeft } from "lucide-react";
import { ADMIN_NAV } from "@/lib/admin-nav";

export default function AdminPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    fetch("/api/admin/products")
      .then((r) => {
        if (r.ok) setAuthed(true);
      })
      .finally(() => setChecking(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setAuthed(true);
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || "رمز اشتباه است");
      }
    } catch {
      setError("خطای شبکه");
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setAuthed(false);
    router.refresh();
  };

  if (checking) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="mx-auto max-w-sm py-12 sm:py-20">
        <div className="mb-8 text-center">
          <p className="text-xs tracking-[0.25em] text-[#D4AF7A] uppercase">Avorgan</p>
          <h1 className="mt-2 text-2xl font-light text-[#F5F0EB]">ورود به پنل</h1>
        </div>
        <form
          onSubmit={handleLogin}
          className="space-y-4 rounded-3xl border border-[#D4AF7A]/15 bg-[#141210] p-6 sm:p-8"
        >
          <div>
            <label className="mb-1.5 block text-sm text-[#8A8279]">رمز عبور ادمین</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-3.5 text-base text-[#F5F0EB] outline-none focus:border-[#D4AF7A]/50"
              placeholder="رمز عبور"
              autoFocus
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D4AF7A] py-3.5 text-sm font-semibold text-[#0F0D0C] hover:opacity-90 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "ورود"}
          </button>
        </form>
      </div>
    );
  }

  // همه بخش‌ها به‌جز خود داشبورد
  const cards = ADMIN_NAV.filter((i) => i.href !== "/admin");

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-wide text-[#D4AF7A]">مدیریت فروشگاه</p>
          <h1 className="mt-1 text-2xl font-light text-[#F5F0EB] sm:text-3xl">داشبورد</h1>
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-[#8A8279] transition hover:border-red-400/30 hover:text-red-400"
        >
          <LogOut className="h-4 w-4" />
          خروج
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.href}
              href={c.href}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#D4AF7A]/12 bg-gradient-to-br from-[#1A1715] to-[#12100E] p-4 transition duration-300 hover:border-[#D4AF7A]/35 hover:shadow-[0_0_40px_-12px_rgba(212,175,122,0.25)] sm:p-6"
            >
              <div className="mb-4 flex items-start justify-between gap-2">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D4AF7A]/12 transition group-hover:bg-[#D4AF7A]/20 sm:h-12 sm:w-12">
                  <Icon className="h-5 w-5 text-[#D4AF7A] sm:h-6 sm:w-6" strokeWidth={1.5} />
                </div>
                <ArrowLeft className="h-4 w-4 text-[#6B645C] opacity-0 transition group-hover:opacity-100" />
              </div>
              <p className="text-sm font-medium text-[#F5F0EB] sm:text-base">{c.label}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#8A8279] sm:text-xs">
                {c.desc}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
