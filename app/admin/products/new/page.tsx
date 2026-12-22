import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin");
  }

  let categories: { id: string; name: string }[] = [];
  let collections: { id: string; name: string }[] = [];
  try {
    [categories, collections] = await Promise.all([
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

  return (
    <div>
      <div className="mb-6 flex items-center gap-2 text-sm text-[#8A8279]">
        <Link href="/admin/products" className="hover:text-[#D4AF7A]">
          محصولات
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="text-[#F5F0EB]">محصول جدید</span>
      </div>
      <h1 className="mb-8 text-2xl font-bold text-[#F5F0EB]">افزودن محصول</h1>
      <ProductForm categories={categories} collections={collections} />
    </div>
  );
}
