"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";

export default function Header() {
  const { totalItems } = useCart();

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-brand-bg/80 backdrop-blur-md border-b border-brand-border">
      <div className="container-custom flex items-center justify-between h-16 md:h-20">
        <Link href="/" className="flex flex-col">
          <span className="text-xl md:text-2xl font-semibold tracking-wide text-brand-gold">
            AVORGAN
          </span>
          <span className="text-[10px] tracking-[0.2em] text-brand-muted uppercase">
            Beauty
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm text-brand-muted">
          <Link href="/products" className="hover:text-brand-gold transition">
            محصولات
          </Link>
          <Link href="/#about" className="hover:text-brand-gold transition">
            درباره ما
          </Link>
          <Link href="/contact" className="hover:text-brand-gold transition">
            تماس
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/cart"
            className="relative text-sm text-brand-muted hover:text-brand-gold transition"
          >
            سبد خرید
            {totalItems > 0 && (
              <span className="absolute -top-2 -left-3 bg-brand-gold text-brand-bg text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {totalItems > 9 ? "۹+" : totalItems}
              </span>
            )}
          </Link>
          <Link href="/products" className="btn-primary text-sm px-5 py-2 hidden sm:inline-flex">
            فروشگاه
          </Link>
        </div>
      </div>
    </header>
  );
}
