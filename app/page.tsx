import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

async function getFeatured() {
  try {
    return await prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      take: 6,
      select: {
        id: true,
        name: true,
        slug: true,
        shortDesc: true,
        price: true,
        compareAtPrice: true,
        images: true,
        stock: true,
        isFeatured: true,
      },
    });
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const products = await getFeatured();

  return (
    <div className="relative overflow-hidden">
      {/* Soft ambient gold glows — pure CSS, very light */}
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-[#D4AF7A]/[0.07] blur-3xl lux-ambient"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute top-[40%] -right-24 h-72 w-72 rounded-full bg-[#D4AF7A]/[0.04] blur-3xl lux-ambient"
        aria-hidden
      />

      {/* Hero */}
      <section className="relative pb-16 pt-10 md:pb-24 md:pt-16">
        <div className="container-custom">
          <div className="mx-auto max-w-3xl text-center">
            <p className="lux-reveal mb-5 text-[11px] tracking-[0.35em] text-[#D4AF7A] uppercase sm:text-xs">
              Dip Powder System
            </p>

            <h1 className="lux-reveal lux-reveal-d1 text-3xl font-light leading-[1.35] text-[#F5F0EB] sm:text-5xl md:text-6xl lg:text-[3.5rem]">
              ناخنی که
              <span className="mt-1 block font-normal lux-gold-text">بدون دستگاه</span>
              <span className="mt-1 block">درخشش حرفه‌ای دارد</span>
            </h1>

            <div className="lux-line-grow gold-line mx-auto mt-7 w-28 sm:w-36" />

            <p className="lux-reveal lux-reveal-d2 mx-auto mt-7 max-w-xl text-base leading-relaxed text-[#A89F94] sm:text-lg">
              سیستم دیپ پودر آوُرگان؛ زیبایی، حجم و استحکام ناخن در خانه —
              بدون UV/LED و بدون سوهان‌کشی تهاجمی.
            </p>

            <div className="lux-reveal lux-reveal-d3 mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
              <Link href="/products" className="btn-primary w-full sm:w-auto">
                کشف مجموعه
              </Link>
              <Link href="/#ritual" className="btn-outline w-full sm:w-auto">
                آیین مانیکور
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="lux-reveal lux-reveal-d4 relative border-y border-[#D4AF7A]/12 bg-[#1A1715]/40 py-10 backdrop-blur-sm">
        <div className="container-custom grid grid-cols-2 gap-8 text-center md:grid-cols-4 md:gap-6">
          {[
            { v: "۳ هفته", l: "ماندگاری" },
            { v: "بدون UV", l: "دستگاه لازم نیست" },
            { v: "فاقد", l: "آکریلیک" },
            { v: "حرفه‌ای", l: "نتیجه سالن" },
          ].map((s) => (
            <div key={s.l} className="relative">
              <p className="text-xl font-light tracking-wide text-[#D4AF7A] sm:text-2xl md:text-3xl">
                {s.v}
              </p>
              <p className="mt-1.5 text-xs text-[#8A8279] sm:text-sm">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Products */}
      <section id="products" className="relative py-16 md:py-24">
        <div className="container-custom">
          <div className="mb-12 text-center md:mb-16">
            <p className="mb-3 text-[11px] tracking-[0.3em] text-[#D4AF7A] uppercase">
              Collection
            </p>
            <h2 className="text-2xl font-light text-[#F5F0EB] sm:text-3xl md:text-4xl">
              مجموعه‌ای برای هر مانیکور
            </h2>
            <div className="gold-line mx-auto mt-5 w-16" />
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
              {products.map((p, i) => (
                <div
                  key={p.id}
                  className="lux-reveal"
                  style={{ animationDelay: `${0.08 * (i % 6)}s` }}
                >
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-[#8A8279]">
              هنوز محصولی ثبت نشده — از پنل ادمین اضافه کنید.
            </p>
          )}

          <div className="mt-12 text-center md:mt-16">
            <Link href="/products" className="btn-outline">
              مشاهده همه محصولات
            </Link>
          </div>
        </div>
      </section>

      {/* Ritual / about */}
      <section id="ritual" className="relative border-t border-[#D4AF7A]/10 py-16 md:py-24">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-[#D4AF7A]/40 to-transparent"
          aria-hidden
        />
        <div className="container-custom max-w-3xl text-center">
          <p className="mb-3 text-[11px] tracking-[0.3em] text-[#D4AF7A] uppercase">
            The Ritual
          </p>
          <h2 className="mb-5 text-2xl font-light text-[#F5F0EB] sm:text-3xl">
            آیین مانیکور آوُرگان
          </h2>
          <div className="gold-line mx-auto mb-8 w-16" />
          <p className="leading-8 text-[#A89F94] sm:text-lg sm:leading-9">
            لایه‌لایه، آرام و دقیق — از آماده‌سازی تا تاپ‌کات نهایی.
            سیستم دیپ پودر آوُرگان طوری طراحی شده که نتیجه‌ای نزدیک به سالن
            را بدون پیچیدگی دستگاه‌های UV در خانه تجربه کنید.
          </p>
          <div className="mt-10 grid gap-4 text-right sm:grid-cols-3 sm:gap-6">
            {[
              { n: "۰۱", t: "آماده‌سازی", d: "کوتیکول و سطح ناخن" },
              { n: "۰۲", t: "دیپ و حجم", d: "بیس و پودر حرفه‌ای" },
              { n: "۰۳", t: "درخشش نهایی", d: "تاپ‌کات شیشه‌ای" },
            ].map((step) => (
              <div
                key={step.n}
                className="rounded-2xl border border-[#D4AF7A]/12 bg-[#1A1715]/40 p-5 transition duration-500 hover:border-[#D4AF7A]/30"
              >
                <p className="mb-2 font-mono text-xs tracking-widest text-[#D4AF7A]">
                  {step.n}
                </p>
                <p className="mb-1 font-medium text-[#F5F0EB]">{step.t}</p>
                <p className="text-sm text-[#8A8279]">{step.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="relative py-14 md:py-20">
        <div className="container-custom">
          <div className="relative overflow-hidden rounded-3xl border border-[#D4AF7A]/20 bg-gradient-to-br from-[#1A1715] to-[#0F0D0C] px-6 py-12 text-center sm:px-12">
            <div
              className="pointer-events-none absolute -left-10 top-1/2 h-40 w-40 -translate-y-1/2 rounded-full bg-[#D4AF7A]/10 blur-3xl"
              aria-hidden
            />
            <h2 className="relative text-xl font-light text-[#F5F0EB] sm:text-2xl md:text-3xl">
              زیبایی حرفه‌ای، از خانه شروع می‌شود
            </h2>
            <p className="relative mx-auto mt-3 max-w-md text-sm text-[#8A8279] sm:text-base">
              مجموعه کامل سیستم دیپ پودر را همین حالا ببینید.
            </p>
            <Link href="/products" className="btn-primary relative mt-8 inline-flex">
              ورود به فروشگاه
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
