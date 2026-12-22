"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  useState,
  useEffect,
  useRef,
  useTransition,
  FormEvent,
  useCallback,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X, Loader2, Package } from "lucide-react";
import { formatPrice } from "@/lib/utils";

type Hit = {
  id: string;
  name: string;
  slug: string;
  price: number;
  images: string[];
  stock: number;
  category: { name: string } | null;
};

type Props = {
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
  const [panelOpen, setPanelOpen] = useState(false);
  const [hits, setHits] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const [pending, startTransition] = useTransition();
  const [active, setActive] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const close = useCallback(() => {
    setPanelOpen(false);
    setActive(-1);
  }, []);

  // بستن با کلیک بیرون
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [close]);

  // پیشنهاد زنده با debounce
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const term = q.trim();
    if (term.length < 1) {
      setHits([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products/search?q=${encodeURIComponent(term)}`
        );
        const data = await res.json();
        setHits(data.products || []);
        setActive(-1);
      } catch {
        setHits([]);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [q]);

  const goAll = (e?: FormEvent) => {
    e?.preventDefault();
    const query = q.trim();
    const category = searchParams.get("category");
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category) params.set("category", category);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/products?${qs}` : "/products");
      close();
    });
  };

  const clear = () => {
    setQ("");
    setHits([]);
    inputRef.current?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!panelOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setPanelOpen(true);
      return;
    }
    if (e.key === "Escape") {
      close();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, hits.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter" && active >= 0 && hits[active]) {
      e.preventDefault();
      router.push(`/products/${hits[active].slug}`);
      close();
    }
  };

  const showDropdown = panelOpen && q.trim().length > 0;

  const results = (
    <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-[#D4AF7A]/20 bg-[#1A1715] shadow-2xl shadow-black/50">
      {loading && (
        <div className="flex items-center gap-2 px-4 py-3 text-sm text-[#8A8279]">
          <Loader2 className="h-4 w-4 animate-spin" />
          در حال جستجو...
        </div>
      )}

      {!loading && hits.length === 0 && (
        <div className="px-4 py-6 text-center text-sm text-[#8A8279]">
          نتیجه‌ای پیدا نشد
        </div>
      )}

      {!loading && hits.length > 0 && (
        <ul className="max-h-80 overflow-y-auto py-1">
          {hits.map((p, i) => (
            <li key={p.id}>
              <Link
                href={`/products/${p.slug}`}
                onClick={close}
                className={`flex items-center gap-3 px-3 py-2.5 transition ${
                  i === active ? "bg-[#D4AF7A]/15" : "hover:bg-white/5"
                }`}
                onMouseEnter={() => setActive(i)}
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#0F0D0C]">
                  {p.images[0] ? (
                    <Image
                      src={p.images[0]}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Package className="h-4 w-4 text-[#6B645C]" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-[#F5F0EB]">{p.name}</p>
                  <p className="mt-0.5 text-xs text-[#8A8279]">
                    {p.category?.name ? `${p.category.name} · ` : ""}
                    {formatPrice(p.price)}
                    {p.stock <= 0 ? " · ناموجود" : ""}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => goAll()}
        className="flex w-full items-center justify-center gap-2 border-t border-[#D4AF7A]/12 px-4 py-2.5 text-xs text-[#D4AF7A] transition hover:bg-[#D4AF7A]/10"
      >
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
        مشاهده همه نتایج
      </button>
    </div>
  );

  // ——— نسخه هدر (آیکون) ———
  if (compact) {
    return (
      <div className={`relative ${className}`} ref={wrapRef}>
        <button
          type="button"
          onClick={() => {
            setPanelOpen(true);
            setTimeout(() => inputRef.current?.focus(), 50);
          }}
          className="flex items-center text-brand-muted transition hover:text-brand-gold"
          aria-label="جستجو"
        >
          <Search className="h-5 w-5" />
        </button>

        {panelOpen && (
          <>
            <div className="fixed inset-0 z-40 bg-black/50" aria-hidden />
            <div className="fixed left-1/2 top-20 z-50 w-[min(92vw,24rem)] -translate-x-1/2 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-3 sm:w-80 sm:translate-x-0">
              <form
                onSubmit={goAll}
                className="rounded-2xl border border-[#D4AF7A]/25 bg-[#1A1715] p-2 shadow-2xl"
              >
                <div className="flex items-center gap-2 px-1">
                  <Search className="h-4 w-4 shrink-0 text-[#8A8279]" />
                  <input
                    ref={inputRef}
                    autoFocus
                    value={q}
                    onChange={(e) => {
                      setQ(e.target.value);
                      setPanelOpen(true);
                    }}
                    onKeyDown={onKey}
                    placeholder={placeholder}
                    className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-[#F5F0EB] outline-none placeholder:text-[#6B645C]"
                  />
                  {q && (
                    <button type="button" onClick={clear} className="text-[#8A8279]">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </form>
              {q.trim() && (
                <div className="relative mt-1">{results}</div>
              )}
            </div>
          </>
        )}
      </div>
    );
  }

  // ——— نسخه صفحه محصولات ———
  return (
    <div className={`relative ${className}`} ref={wrapRef}>
      <form onSubmit={goAll}>
        <Search className="pointer-events-none absolute right-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#8A8279]" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPanelOpen(true);
          }}
          onFocus={() => setPanelOpen(true)}
          onKeyDown={onKey}
          placeholder={placeholder}
          className="w-full rounded-full border border-[#D4AF7A]/20 bg-[#1A1715]/60 py-2.5 pr-10 pl-10 text-sm text-[#F5F0EB] outline-none placeholder:text-[#6B645C] focus:border-[#D4AF7A]/45"
          autoComplete="off"
        />
        {q ? (
          <button
            type="button"
            onClick={clear}
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 text-[#8A8279] hover:text-[#D4AF7A]"
            aria-label="پاک کردن"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </form>
      {showDropdown && results}
    </div>
  );
}
