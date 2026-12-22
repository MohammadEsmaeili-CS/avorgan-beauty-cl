"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition, FormEvent } from "react";
import { Search, X } from "lucide-react";

type Props = {
  /** نسخه جمع‌وجور برای هدر */
  compact?: boolean;
  className?: string;
  placeholder?: string;
};

export function SearchBox({
  compact = false,
  className = "",
  placeholder = "جستجوی محصول...",
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const query = q.trim();
    const category = searchParams.get("category");
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category) params.set("category", category);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/products?${qs}` : "/products");
      setOpen(false);
    });
  };

  const clear = () => {
    setQ("");
    const category = searchParams.get("category");
    startTransition(() => {
      router.push(category ? `/products?category=${category}` : "/products");
    });
  };

  if (compact) {
    return (
      <div className={`relative ${className}`}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center text-brand-muted transition hover:text-brand-gold"
          aria-label="جستجو"
        >
          <Search className="h-5 w-5" />
        </button>

        {open && (
          <>
            <div
              className="fixed inset-0 z-40 bg-black/40"
              onClick={() => setOpen(false)}
              aria-hidden
            />
            <form
              onSubmit={submit}
              className="absolute left-1/2 top-full z-50 mt-3 w-[min(90vw,20rem)] -translate-x-1/2 rounded-2xl border border-[#D4AF7A]/25 bg-[#1A1715] p-2 shadow-xl sm:left-auto sm:right-0 sm:translate-x-0"
            >
              <div className="flex items-center gap-2">
                <Search className="mr-1 h-4 w-4 shrink-0 text-[#8A8279]" />
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={placeholder}
                  className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#F5F0EB] outline-none placeholder:text-[#6B645C]"
                />
                {q && (
                  <button type="button" onClick={clear} className="text-[#8A8279]">
                    <X className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="submit"
                  disabled={pending}
                  className="rounded-xl bg-[#D4AF7A] px-3 py-1.5 text-xs font-medium text-[#0F0D0C]"
                >
                  برو
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={`relative ${className}`}>
      <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8279]" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-full border border-[#D4AF7A]/20 bg-[#1A1715]/60 py-2.5 pr-10 pl-10 text-sm text-[#F5F0EB] outline-none placeholder:text-[#6B645C] focus:border-[#D4AF7A]/45"
      />
      {q ? (
        <button
          type="button"
          onClick={clear}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A8279] hover:text-[#D4AF7A]"
          aria-label="پاک کردن"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </form>
  );
}
