import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "مجموعه‌ها",
  description: "مجموعه‌های اختصاصی محصولات آوُرگان",
};

async function getCollections() {
  try {
    return await prisma.productCollection.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        _count: { select: { products: { where: { isActive: true } } } },
      },
    });
  } catch {
    return [];
  }
}

export default async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-2 text-3xl font-bold text-brand-text">مجموعه‌ها</h1>
      <p className="mb-10 text-brand-muted">
        هر مجموعه صفحه اختصاصی خودش را دارد — مثل همه رنگ‌های پودر دیپ.
      </p>

      {collections.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-brand-gold/20 py-16 text-center text-brand-muted">
          هنوز مجموعه‌ای تعریف نشده.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((c) => (
            <Link
              key={c.id}
              href={`/collections/${c.slug}`}
              className="group overflow-hidden rounded-2xl border border-brand-border bg-brand-bg-soft/50 transition hover:border-brand-gold/40"
            >
              <div className="relative aspect-[16/10] bg-brand-bg-soft">
                {c.image ? (
                  <Image
                    src={c.image}
                    alt={c.name}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    sizes="(max-width: 640px) 100vw, 33vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-4xl text-brand-gold/30">
                    ✦
                  </div>
                )}
              </div>
              <div className="p-5">
                <h2 className="text-lg text-brand-text group-hover:text-brand-gold">
                  {c.name}
                </h2>
                {c.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-brand-muted">
                    {c.description}
                  </p>
                )}
                <p className="mt-3 text-xs text-brand-gold">
                  {c._count.products} محصول
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
