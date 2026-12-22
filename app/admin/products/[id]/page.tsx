import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { redirect, notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditProductPage({ params }: Props) {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin");
  }

  const { id } = await params;

  let product = null;
  let categories: { id: string; name: string }[] = [];
  let collections: { id: string; name: string }[] = [];
  try {
    [product, categories, collections] = await Promise.all([
      prisma.product.findUnique({ where: { id } }),
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true },
      }),
      prisma.productCollection.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true },
      }),
    ]);
  } catch {
    // ignore
  }

  if (!product) notFound();

  return (
    <div>
      <div className="mb-6 flex items-center gap-2 text-sm text-[#8A8279]">
        <Link href="/admin/products" className="hover:text-[#D4AF7A]">
          محصولات
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="line-clamp-1 text-[#F5F0EB]">{product.name}</span>
      </div>
      <h1 className="mb-8 text-2xl font-bold text-[#F5F0EB]">ویرایش محصول</h1>
      <ProductForm
        categories={categories}
        collections={collections}
        initial={{
          id: product.id,
          name: product.name,
          description: product.description || "",
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          stock: product.stock,
          sku: product.sku || "",
          features: product.features,
          isActive: product.isActive,
          isFeatured: product.isFeatured,
          categoryId: product.categoryId,
          collectionId: product.collectionId,
          images: product.images,
        }}
      />
    </div>
  );
}
