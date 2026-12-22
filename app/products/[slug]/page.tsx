import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import { ProductReviews } from "@/components/ProductReviews";
import { ProductPurchase } from "@/components/ProductPurchase";
import { TrustStrip } from "@/components/TrustStrip";
import { JsonLd } from "@/components/JsonLd";
import {
  buildPageMetadata,
  productJsonLd,
  breadcrumbJsonLd,
} from "@/lib/seo";
import { ArrowRight, Check } from "lucide-react";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

async function getProduct(slug: string) {
  try {
    return await prisma.product.findUnique({
      where: { slug, isActive: true },
      include: {
        category: { select: { name: true, slug: true } },
        reviews: {
          where: { isApproved: true },
          select: { rating: true },
        },
        variants: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
          select: {
            id: true,
            name: true,
            nameEn: true,
            price: true,
            compareAtPrice: true,
            stock: true,
            image: true,
            colorHex: true,
          },
        },
      },
    });
  } catch {
    return null;
  }
}

async function getRelated(categoryId: string | null | undefined, excludeId: string) {
  if (!categoryId) return [];
  try {
    return await prisma.product.findMany({
      where: { categoryId, isActive: true, id: { not: excludeId } },
      take: 4,
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        compareAtPrice: true,
        images: true,
        stock: true,
        variants: {
          where: { isActive: true },
          select: { id: true, colorHex: true },
          take: 8,
        },
      },
    });
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "محصول یافت نشد", robots: { index: false } };

  const desc =
    product.shortDesc ||
    product.description?.slice(0, 160) ||
    product.name;
  const image = product.images?.[0] || null;

  return buildPageMetadata({
    title: product.name,
    description: desc,
    path: `/products/${product.slug}`,
    image,
  });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const related = await getRelated(product.categoryId, product.id);

  const ratingCount = product.reviews?.length || 0;
  const ratingAverage =
    ratingCount > 0
      ? product.reviews.reduce((s, r) => s + r.rating, 0) / ratingCount
      : undefined;

  const crumbs = [
    { name: "خانه", path: "/" },
    { name: "محصولات", path: "/products" },
  ];
  if (product.category) {
    crumbs.push({
      name: product.category.name,
      path: `/products?category=${product.category.slug}`,
    });
  }
  crumbs.push({ name: product.name, path: `/products/${product.slug}` });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd
        data={productJsonLd({
          name: product.name,
          description: product.description,
          slug: product.slug,
          price: product.price,
          images: product.images,
          stock: product.stock,
          sku: product.sku,
          ratingAverage: ratingAverage
            ? Math.round(ratingAverage * 10) / 10
            : undefined,
          ratingCount: ratingCount || undefined,
        })}
      />
      <JsonLd data={breadcrumbJsonLd(crumbs)} />

      <nav className="mb-8 flex items-center gap-2 text-sm text-brand-muted">
        <Link href="/" className="hover:text-brand-gold">
          خانه
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-brand-gold">
          محصولات
        </Link>
        {product.category && (
          <>
            <ArrowRight className="h-3.5 w-3.5" />
            <Link
              href={`/products?category=${product.category.slug}`}
              className="hover:text-brand-gold"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="line-clamp-1 text-brand-text/80">{product.name}</span>
      </nav>

      {product.category && (
        <Link
          href={`/products?category=${product.category.slug}`}
          className="mb-2 inline-block text-sm text-brand-gold hover:underline"
        >
          {product.category.name}
        </Link>
      )}
      <h1 className="mb-6 text-2xl font-bold leading-relaxed text-brand-text sm:text-3xl">
        {product.name}
      </h1>

      <ProductPurchase
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          stock: product.stock,
          images: product.images || [],
        }}
        variants={product.variants || []}
      />

      {product.description && (
        <p className="mt-10 max-w-3xl leading-relaxed text-brand-muted">{product.description}</p>
      )}

      {product.features && product.features.length > 0 && (
        <div className="mt-8 max-w-3xl">
          <h2 className="mb-3 text-sm font-semibold text-brand-gold">ویژگی‌ها و نحوه استفاده</h2>
          <ul className="space-y-2">
            {product.features.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-brand-text/90">
                <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-gold" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-10">
        <TrustStrip />
      </div>

      <ProductReviews slug={product.slug} />

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-8 text-2xl font-bold text-brand-text">محصولات مرتبط</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
