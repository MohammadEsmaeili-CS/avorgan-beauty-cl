"use client";

import Link from "next/link";
import { Suspense } from "react";
import { ShoppingBag, User } from "lucide-react";
import { useCart } from "./CartProvider";
import { useAuth } from "./AuthProvider";
import { SearchBox } from "./SearchBox";

export default function Header() {
  const { totalItems, setIsOpen } = useCart();
  const { user, loading } = useAuth();
  const loggedIn = !!user;

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-brand-border bg-brand-bg/80 backdrop-blur-md">
      <div className="container-custom flex h-16 items-center justify-between md:h-20">
        <Link href="/" className="flex flex-col">
          <span className="text-xl font-semibold tracking-wide text-brand-gold md:text-2xl">
            AVORGAN
          </span>
          <span className="text-[10px] tracking-[0.2em] text-brand-muted uppercase">
            Beauty
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-brand-muted md:flex">
          <Link href="/kit" className="text-brand-gold transition hover:opacity-90">
            کیت شخصی
          </Link>
          <Link href="/products?category=dip-colors" className="transition hover:text-brand-gold">
            رنگ‌ها
          </Link>
          <Link href="/products" className="transition hover:text-brand-gold">
            همه محصولات
          </Link>
          <Link href="/contact" className="transition hover:text-brand-gold">
            تماس
          </Link>
        </nav>

        <div className="flex items-center gap-3 sm:gap-4">
          <Suspense fallback={null}>
            <SearchBox compact />
          </Suspense>

          <Link
            href={loggedIn ? "/account" : "/login"}
            className="flex items-center gap-1 text-sm text-brand-muted transition hover:text-brand-gold"
            aria-label={loggedIn ? "حساب کاربری" : "ورود"}
          >
            <User className="h-5 w-5" />
            <span className="hidden sm:inline">
              {loading ? "..." : loggedIn ? "حساب من" : "ورود"}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="relative flex items-center gap-1.5 text-sm text-brand-muted transition hover:text-brand-gold"
            aria-label="سبد خرید"
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="hidden sm:inline">سبد خرید</span>
            {totalItems > 0 && (
              <span className="absolute -top-2 -left-3 flex h-5 w-5 items-center justify-center rounded-full bg-brand-gold text-[10px] font-bold text-brand-bg">
                {totalItems > 9 ? "۹+" : totalItems}
              </span>
            )}
          </button>

          <Link
            href="/kit"
            className="btn-primary hidden px-5 py-2 text-sm sm:inline-flex"
          >
            ساخت کیت
          </Link>
        </div>
      </div>
    </header>
  );
}
