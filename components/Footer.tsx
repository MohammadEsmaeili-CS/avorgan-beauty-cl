import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-brand-gold/12 bg-brand-bg-soft py-12 md:py-14">
      <div className="container-custom flex flex-col items-center justify-between gap-8 md:flex-row md:items-start">
        <div className="text-center md:text-right">
          <p className="text-lg tracking-[0.15em] text-brand-gold">AVORGAN</p>
          <p className="mt-1 text-[10px] tracking-[0.35em] text-brand-muted uppercase">
            Beauty · Dip Powder
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-brand-muted">
            سیستم حرفه‌ای دیپ پودر برای مانیکور ماندگار در خانه.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-6 text-sm text-brand-muted md:gap-10">
          <Link href="/products" className="transition hover:text-brand-gold">
            محصولات
          </Link>
          <Link href="/contact" className="transition hover:text-brand-gold">
            تماس
          </Link>
          <Link href="/login" className="transition hover:text-brand-gold">
            ورود
          </Link>
          <Link href="/#ritual" className="transition hover:text-brand-gold">
            آیین مانیکور
          </Link>
        </div>
      </div>

      <div className="container-custom mt-10">
        <div className="gold-line mb-6 opacity-40" />
        <p className="text-center text-xs text-brand-muted">
          © {new Date().getFullYear()} آوُرگان بیوتی — تمامی حقوق محفوظ است.
        </p>
      </div>
    </footer>
  );
}
