import { isAdminAuthenticated } from "@/lib/admin-auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CollectionForm } from "@/components/admin/CollectionForm";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditCollectionPage({ params }: Props) {
  if (!(await isAdminAuthenticated())) redirect("/admin");
  const { id } = await params;

  let collection = null;
  let products: { id: string; name: string }[] = [];
  try {
    [collection, products] = await Promise.all([
      prisma.productCollection.findUnique({
        where: { id },
        include: { products: { select: { id: true } } },
      }),
      prisma.product.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true },
      }),
    ]);
  } catch {
    // ignore
  }

  if (!collection) notFound();

  return (
    <div>
      <div className="mb-6 flex items-center gap-2 text-sm text-[#8A8279]">
        <Link href="/admin/collections" className="hover:text-[#D4AF7A]">
          مجموعه‌ها
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="line-clamp-1 text-[#F5F0EB]">{collection.name}</span>
      </div>
      <h1 className="mb-8 text-2xl font-bold text-[#F5F0EB]">ویرایش مجموعه</h1>
      <CollectionForm
        products={products}
        initial={{
          id: collection.id,
          name: collection.name,
          description: collection.description || "",
          image: collection.image || "",
          isActive: collection.isActive,
          sortOrder: collection.sortOrder,
          productIds: collection.products.map((p) => p.id),
        }}
      />
    </div>
  );
}
