import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#D4AF7A]/12 bg-[#0A0908] py-12 md:py-14">
      <div className="container-custom flex flex-col items-center justify-between gap-8 md:flex-row md:items-start">
        <div className="text-center md:text-right">
          <p className="text-lg tracking-[0.15em] text-[#D4AF7A]">AVORGAN</p>
          <p className="mt-1 text-[10px] tracking-[0.35em] text-[#8A8279] uppercase">
            Beauty · Dip Powder
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#6B645C]">
            سیستم حرفه‌ای دیپ پودر برای مانیکور ماندگار در خانه.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-6 text-sm text-[#8A8279] md:gap-10">
          <Link href="/products" className="transition hover:text-[#D4AF7A]">
            محصولات
          </Link>
          <Link href="/contact" className="transition hover:text-[#D4AF7A]">
            تماس
          </Link>
          <Link href="/login" className="transition hover:text-[#D4AF7A]">
            ورود
          </Link>
          <Link href="/#ritual" className="transition hover:text-[#D4AF7A]">
            آیین مانیکور
          </Link>
        </div>
      </div>

      <div className="container-custom mt-10">
        <div className="gold-line mb-6 opacity-40" />
        <p className="text-center text-xs text-[#5C564F]">
          © {new Date().getFullYear()} آوُرگان بیوتی — تمامی حقوق محفوظ است.
        </p>
      </div>
    </footer>
  );
}
