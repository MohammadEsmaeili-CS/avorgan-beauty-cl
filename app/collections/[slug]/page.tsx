import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import { ArrowRight } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

async function getCollection(slug: string) {
  try {
    return await prisma.productCollection.findFirst({
      where: { slug, isActive: true },
      include: {
        products: {
          where: { isActive: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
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
        },
      },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const c = await getCollection(slug);
  if (!c) return { title: "مجموعه یافت نشد" };
  return buildPageMetadata({
    title: c.name,
    description: c.description || c.name,
    path: `/collections/${c.slug}`,
    image: c.image,
  });
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-6 flex items-center gap-2 text-sm text-brand-muted">
        <Link href="/" className="hover:text-brand-gold">
          خانه
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <Link href="/collections" className="hover:text-brand-gold">
          مجموعه‌ها
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="text-brand-text/80">{collection.name}</span>
      </nav>

      <div className="mb-10 max-w-2xl">
        <p className="mb-2 text-[11px] tracking-[0.3em] text-brand-gold uppercase">
          Collection
        </p>
        <h1 className="text-3xl font-light text-brand-text sm:text-4xl">
          {collection.name}
        </h1>
        {collection.description && (
          <p className="mt-3 leading-relaxed text-brand-muted">
            {collection.description}
          </p>
        )}
        <p className="mt-2 text-sm text-brand-muted">
          {collection.products.length} محصول در این مجموعه
        </p>
      </div>

      {collection.products.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {collection.products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-brand-gold/20 py-16 text-center text-brand-muted">
          هنوز محصولی به این مجموعه اضافه نشده.
        </p>
      )}
    </div>
  );
}
