"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { formatPrice } from "@/lib/utils";
import { ArrowRight, Heart, Loader2, Trash2 } from "lucide-react";

type Item = {
  id: string;
  productId: string;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    compareAtPrice: number | null;
    images: string[];
    stock: number;
    isActive: boolean;
  };
};

export default function WishlistPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    fetch("/api/auth/wishlist", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => setItems(data.items || []))
      .finally(() => setLoading(false));

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    load();
  }, [user, authLoading, router]);

  const remove = async (productId: string) => {
    await fetch(`/api/auth/wishlist?productId=${productId}`, {
      method: "DELETE",
      credentials: "include",
    });
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-2 flex items-center gap-2 text-sm text-[#8A8279]">
        <Link href="/account" className="hover:text-[#D4AF7A]">
          حساب کاربری
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="text-[#F5F0EB]">علاقه‌مندی‌ها</span>
      </div>

      <h1 className="mb-6 flex items-center gap-2 text-2xl font-bold text-[#F5F0EB]">
        <Heart className="h-6 w-6 text-[#D4AF7A]" />
        علاقه‌مندی‌ها
      </h1>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF7A]/20 py-16 text-center text-[#8A8279]">
          هنوز محصولی ذخیره نکرده‌اید.
          <div className="mt-4">
            <Link href="/products" className="text-[#D4AF7A] hover:underline">
              مشاهده محصولات
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex gap-4 rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/40 p-4"
            >
              <Link
                href={`/products/${item.product.slug}`}
                className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-[#0F0D0C]"
              >
                {item.product.images[0] ? (
                  <Image
                    src={item.product.images[0]}
                    alt={item.product.name}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                ) : null}
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/products/${item.product.slug}`}
                  className="font-medium text-[#F5F0EB] hover:text-[#D4AF7A]"
                >
                  {item.product.name}
                </Link>
                <p className="mt-1 text-sm text-[#D4AF7A]">
                  {formatPrice(item.product.price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => remove(item.productId)}
                className="self-start rounded-full p-2 text-[#8A8279] hover:text-red-400"
                aria-label="حذف"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
