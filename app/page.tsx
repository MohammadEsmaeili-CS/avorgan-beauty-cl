import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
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
            <Link href="/#products" className="hover:text-brand-gold transition">
              محصولات
            </Link>
            <Link href="/#about" className="hover:text-brand-gold transition">
              درباره ما
            </Link>
            <Link href="/contact" className="hover:text-brand-gold transition">
              تماس
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/cart"
              className="text-sm text-brand-muted hover:text-brand-gold transition"
            >
              سبد خرید
            </Link>
            <Link href="/products" className="btn-primary text-sm px-5 py-2">
              فروشگاه
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-28 md:pt-36 pb-20 md:pb-28">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-brand-gold text-sm tracking-[0.25em] uppercase mb-6">
              Dip Powder System
            </p>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-light leading-tight text-brand-text mb-6">
              ناخنی که
              <span className="block text-brand-gold mt-2">بدون دستگاه</span>
              درخشش حرفه‌ای دارد
            </h1>
            <p className="text-brand-muted text-lg md:text-xl max-w-xl mx-auto mb-10 leading-relaxed">
              سیستم دیپ پودر آوُرگان؛ زیبایی، حجم و استحکام ناخن در خانه،
              بدون UV/LED و بدون سوهان‌کشی تهاجمی.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/products" className="btn-primary">
                کشف مجموعه
              </Link>
              <Link href="/#ritual" className="btn-outline">
                آیین مانیکور
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-brand-border py-10">
        <div className="container-custom grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-2xl md:text-3xl text-brand-gold font-light">۳ هفته</p>
            <p className="text-sm text-brand-muted mt-1">ماندگاری</p>
          </div>
          <div>
            <p className="text-2xl md:text-3xl text-brand-gold font-light">بدون UV</p>
            <p className="text-sm text-brand-muted mt-1">دستگاه لازم نیست</p>
          </div>
          <div>
            <p className="text-2xl md:text-3xl text-brand-gold font-light">فاقد</p>
            <p className="text-sm text-brand-muted mt-1">آکریلیک</p>
          </div>
          <div>
            <p className="text-2xl md:text-3xl text-brand-gold font-light">حرفه‌ای</p>
            <p className="text-sm text-brand-muted mt-1">نتیجه سالن</p>
          </div>
        </div>
      </section>

      {/* Placeholder for products */}
      <section id="products" className="py-20 md:py-28">
        <div className="container-custom">
          <div className="text-center mb-14">
            <p className="text-brand-gold text-sm tracking-widest uppercase mb-3">
              محصولات
            </p>
            <h2 className="text-3xl md:text-4xl font-light text-brand-text">
              مجموعه‌ای برای هر مانیکور
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Product cards will be dynamic later */}
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="group border border-brand-border rounded-2xl overflow-hidden hover:border-brand-gold/40 transition-all duration-500"
              >
                <div className="aspect-[4/5] bg-brand-bg-soft flex items-center justify-center">
                  <span className="text-brand-muted text-sm">تصویر محصول</span>
                </div>
                <div className="p-6">
                  <h3 className="text-lg text-brand-text mb-2">محصول نمونه {i}</h3>
                  <p className="text-brand-muted text-sm mb-4 line-clamp-2">
                    توضیح کوتاه محصول در اینجا قرار می‌گیرد.
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-brand-gold font-medium">۲۵۰,۰۰۰ تومان</span>
                    <button className="text-sm text-brand-muted hover:text-brand-gold transition">
                      افزودن به سبد
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/products" className="btn-outline">
              مشاهده همه محصولات
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-brand-border py-12">
        <div className="container-custom flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-right">
            <p className="text-brand-gold text-lg font-medium">AVORGAN BEAUTY</p>
            <p className="text-brand-muted text-sm mt-1">Dip Powder System</p>
          </div>
          <p className="text-brand-muted text-sm">
            © {new Date().getFullYear()} آوُرگان بیوتی — تمامی حقوق محفوظ است.
          </p>
        </div>
      </footer>
    </div>
  );
}