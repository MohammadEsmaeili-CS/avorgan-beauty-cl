import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import Footer from "@/components/Footer";
import { Reveal } from "@/components/Reveal";

/** کش ۶۰ ثانیه — صفحه اول سریع‌تر لود می‌شود */
export const revalidate = 60;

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
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-[#D4AF7A]/[0.09] blur-3xl lux-ambient"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute top-[45%] -right-24 h-72 w-72 rounded-full bg-[#D4AF7A]/[0.05] blur-3xl lux-ambient"
        aria-hidden
      />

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
              <Link href="/kit" className="btn-primary w-full sm:w-auto">
                ساخت کیت شخصی
              </Link>
              <Link href="/products?category=dip-colors" className="btn-outline w-full sm:w-auto">
                مشاهده رنگ‌ها
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Kit highlight */}
      <Reveal>
        <section className="relative border-y border-[#D4AF7A]/12 bg-[#1A1715]/50 py-12 backdrop-blur-sm">
          <div className="container-custom max-w-3xl text-center">
            <p className="mb-2 text-[11px] tracking-[0.3em] text-[#D4AF7A] uppercase">
              Starter Kit
            </p>
            <h2 className="text-2xl font-light text-[#F5F0EB] sm:text-3xl">
              کیت شخصی‌ات را بساز
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#A89F94] sm:text-base">
              کیت پایه (بیس + تاپ‌کات + ریمور) را بگیر و دقیقاً ۴ رنگ پودر انتخاب کن.
              همه‌چیز برای شروع مانیکور حرفه‌ای در یک پکیج.
            </p>
            <Link href="/kit" className="btn-primary mt-8 inline-flex">
              شروع ساخت کیت
            </Link>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="relative py-10">
          <div className="container-custom grid grid-cols-2 gap-8 text-center md:grid-cols-4 md:gap-6">
            {[
              { v: "۳ هفته", l: "ماندگاری" },
              { v: "بدون UV", l: "دستگاه لازم نیست" },
              { v: "فاقد", l: "آکریلیک" },
              { v: "حرفه‌ای", l: "نتیجه سالن" },
            ].map((s) => (
              <div key={s.l}>
                <p className="text-xl font-light tracking-wide text-[#D4AF7A] sm:text-2xl md:text-3xl">
                  {s.v}
                </p>
                <p className="mt-1.5 text-xs text-[#8A8279] sm:text-sm">{s.l}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <section id="products" className="relative py-16 md:py-24">
        <div className="container-custom">
          <Reveal>
            <div className="mb-12 text-center md:mb-16">
              <p className="mb-3 text-[11px] tracking-[0.3em] text-[#D4AF7A] uppercase">
                Collection
              </p>
              <h2 className="text-2xl font-light text-[#F5F0EB] sm:text-3xl md:text-4xl">
                مجموعه‌ای برای هر مانیکور
              </h2>
              <div className="gold-line mx-auto mt-5 w-16" />
            </div>
          </Reveal>

          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
              {products.map((p, i) => (
                <Reveal key={p.id} delay={i * 80}>
                  <ProductCard product={p} priority={i < 2} />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="text-center text-[#8A8279]">
              هنوز محصولی ثبت نشده — از پنل ادمین اضافه کنید.
            </p>
          )}

          <Reveal>
            <div className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row md:mt-16">
              <Link href="/products?category=dip-colors" className="btn-outline">
                همه رنگ‌های پودر
              </Link>
              <Link href="/products" className="btn-outline">
                همه محصولات
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="ritual" className="relative border-t border-[#D4AF7A]/10 py-16 md:py-24">
        <div className="container-custom max-w-3xl text-center">
          <Reveal>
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
          </Reveal>

          <div className="mt-10 grid gap-4 text-right sm:grid-cols-3 sm:gap-6">
            {[
              { n: "۰۱", t: "آماده‌سازی", d: "کوتیکول و سطح ناخن" },
              { n: "۰۲", t: "دیپ و حجم", d: "بیس و پودر حرفه‌ای" },
              { n: "۰۳", t: "درخشش نهایی", d: "تاپ‌کات شیشه‌ای" },
            ].map((step, i) => (
              <Reveal key={step.n} delay={i * 120}>
                <div className="rounded-2xl border border-[#D4AF7A]/12 bg-[#1A1715]/40 p-5 transition duration-500 hover:border-[#D4AF7A]/30">
                  <p className="mb-2 font-mono text-xs tracking-widest text-[#D4AF7A]">
                    {step.n}
                  </p>
                  <p className="mb-1 font-medium text-[#F5F0EB]">{step.t}</p>
                  <p className="text-sm text-[#8A8279]">{step.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative py-14 md:py-20">
        <div className="container-custom">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-[#D4AF7A]/20 bg-gradient-to-br from-[#1A1715] to-[#0F0D0C] px-6 py-12 text-center sm:px-12">
              <div
                className="pointer-events-none absolute -left-10 top-1/2 h-40 w-40 -translate-y-1/2 rounded-full bg-[#D4AF7A]/10 blur-3xl lux-ambient"
                aria-hidden
              />
              <h2 className="relative text-xl font-light text-[#F5F0EB] sm:text-2xl md:text-3xl">
                زیبایی حرفه‌ای، از خانه شروع می‌شود
              </h2>
              <p className="relative mx-auto mt-3 max-w-md text-sm text-[#8A8279] sm:text-base">
                کیت شخصی یا رنگ‌های تکی — هر طور که می‌خواهی شروع کن.
              </p>
              <Link href="/kit" className="btn-primary relative mt-8 inline-flex">
                ساخت کیت شخصی
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
