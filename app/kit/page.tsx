import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { KitBuilder } from "@/components/KitBuilder";
import { ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "کیت شخصی",
  description: "کیت پایه دیپ پودر + انتخاب ۴ رنگ دلخواه",
};

const BASE_SLUGS: { slug: string; role: string }[] = [
  { slug: "pro-liquid-base", role: "بیس اتصال پودر" },
  { slug: "final-top-coat", role: "تاپ‌کات نهایی" },
  { slug: "dip-powder-remover", role: "ریمور (پاک‌کننده)" },
];

async function getKitData() {
  try {
    const [colors, bases] = await Promise.all([
      prisma.product.findMany({
        where: { isActive: true, category: { slug: "dip-colors" } },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          stock: true,
          images: true,
          features: true,
        },
      }),
      prisma.product.findMany({
        where: {
          isActive: true,
          slug: { in: BASE_SLUGS.map((b) => b.slug) },
        },
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          stock: true,
          images: true,
        },
      }),
    ]);

    const roleMap = Object.fromEntries(BASE_SLUGS.map((b) => [b.slug, b.role]));
    const baseItems = BASE_SLUGS.map((b) => bases.find((x) => x.slug === b.slug))
      .filter(Boolean)
      .map((p) => ({
        ...p!,
        role: roleMap[p!.slug] || "",
      }));

    return { colors, baseItems };
  } catch {
    return { colors: [], baseItems: [] };
  }
}

export default async function KitPage() {
  const { colors, baseItems } = await getKitData();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-6 flex items-center gap-2 text-sm text-brand-muted">
        <Link href="/" className="hover:text-brand-gold">
          خانه
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="text-brand-text/80">کیت شخصی</span>
      </nav>

      <div className="mb-10 max-w-2xl">
        <p className="mb-2 text-[11px] tracking-[0.3em] text-brand-gold uppercase">
          Build Your Kit
        </p>
        <h1 className="text-3xl font-light text-brand-text sm:text-4xl">
          کیت شخصی آوُرگان
        </h1>
        <p className="mt-3 leading-relaxed text-brand-muted">
          کیت پایه (بیس، تاپ‌کات، ریمور) را بگیرید و دقیقاً ۴ رنگ پودر دلخواه‌تان را
          انتخاب کنید — مثل یک پکیج آماده، فقط مخصوص شما.
        </p>
        <Link
          href="/products?category=dip-colors"
          className="mt-4 inline-block text-sm text-brand-gold hover:underline"
        >
          فقط می‌خواهم رنگ‌ها را ببینم ←
        </Link>
      </div>

      <KitBuilder colors={colors} baseItems={baseItems} />
    </div>
  );
}
