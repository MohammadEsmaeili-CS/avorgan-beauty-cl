import { isAdminAuthenticated } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CollectionForm } from "@/components/admin/CollectionForm";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NewCollectionPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin");

  let products: { id: string; name: string }[] = [];
  try {
    products = await prisma.product.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    });
  } catch {
    // ignore
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-2 text-sm text-[#8A8279]">
        <Link href="/admin/collections" className="hover:text-[#D4AF7A]">
          مجموعه‌ها
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="text-[#F5F0EB]">جدید</span>
      </div>
      <h1 className="mb-8 text-2xl font-bold text-[#F5F0EB]">مجموعه جدید</h1>
      <CollectionForm products={products} />
    </div>
  );
}
