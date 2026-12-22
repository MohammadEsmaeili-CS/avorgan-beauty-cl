import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import { SearchBox } from "@/components/SearchBox";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "محصولات",
};

type SearchParams = Promise<{ category?: string; q?: string }>;

async function getProducts(categorySlug?: string, q?: string) {
  try {
    const where: any = { isActive: true };
    if (categorySlug) {
      where.category = { slug: categorySlug };
    }
    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { nameEn: { contains: q, mode: "insensitive" } },
        { shortDesc: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }
    return await prisma.product.findMany({
      where,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        compareAtPrice: true,
        images: true,
        stock: true,
        isFeatured: true,
        category: { select: { name: true, slug: true } },
      },
    });
  } catch {
    return [];
  }
}

async function getCategories() {
  try {
    return await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    });
  } catch {
    return [];
  }
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const categorySlug = params.category;
  const q = params.q?.trim();

  const [products, categories] = await Promise.all([
    getProducts(categorySlug, q),
    getCategories(),
  ]);

  const currentCategory = categories.find((c) => c.slug === categorySlug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#F5F0EB]">
            {q
              ? `نتایج «${q}»`
              : currentCategory
                ? currentCategory.name
                : "همه محصولات"}
          </h1>
          <p className="mt-2 text-[#8A8279]">{products.length} محصول یافت شد</p>
        </div>

        <Suspense fallback={null}>
          <SearchBox className="w-full sm:max-w-xs" />
        </Suspense>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        <Link
          href={q ? `/products?q=${encodeURIComponent(q)}` : "/products"}
          className={cn(
            "rounded-full px-4 py-2 text-sm transition-colors",
            !categorySlug
              ? "bg-[#D4AF7A] text-[#0F0D0C] font-medium"
              : "border border-[#D4AF7A]/30 text-[#F5F0EB]/80 hover:border-[#D4AF7A]/60"
          )}
        >
          همه
        </Link>
        {categories.map((cat) => {
          const href = q
            ? `/products?category=${cat.slug}&q=${encodeURIComponent(q)}`
            : `/products?category=${cat.slug}`;
          return (
            <Link
              key={cat.id}
              href={href}
              className={cn(
                "rounded-full px-4 py-2 text-sm transition-colors",
                categorySlug === cat.slug
                  ? "bg-[#D4AF7A] text-[#0F0D0C] font-medium"
                  : "border border-[#D4AF7A]/30 text-[#F5F0EB]/80 hover:border-[#D4AF7A]/60"
              )}
            >
              {cat.name}
            </Link>
          );
        })}
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#D4AF7A]/20 bg-[#1A1715]/30 py-24 text-center">
          <p className="text-lg text-[#8A8279]">محصولی یافت نشد</p>
          <Link
            href="/products"
            className="mt-4 inline-block text-sm text-[#D4AF7A] hover:underline"
          >
            مشاهده همه محصولات
          </Link>
        </div>
      )}
    </div>
  );
}
