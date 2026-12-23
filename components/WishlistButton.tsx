"use client";

import { useEffect, useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export function WishlistButton({
  productId,
  className,
  size = "md",
}: {
  productId: string;
  className?: string;
  size?: "sm" | "md";
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!user) {
      setActive(false);
      setChecked(true);
      return;
    }
    fetch("/api/auth/wishlist", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((data) => {
        const ids = (data.items || []).map((i: any) => i.productId || i.product?.id);
        setActive(ids.includes(productId));
      })
      .finally(() => setChecked(true));
  }, [user, productId]);

  const toggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      router.push("/login");
      return;
    }
    setLoading(true);
    try {
      if (active) {
        await fetch(`/api/auth/wishlist?productId=${productId}`, {
          method: "DELETE",
          credentials: "include",
        });
        setActive(false);
      } else {
        await fetch("/api/auth/wishlist", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
        setActive(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const iconClass = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading || !checked}
      aria-label={active ? "حذف از علاقه‌مندی" : "افزودن به علاقه‌مندی"}
      className={cn(
        "inline-flex items-center justify-center rounded-full border border-white/10 bg-black/30 p-2 text-[#8A8279] backdrop-blur transition hover:border-[#D4AF7A]/40 hover:text-[#D4AF7A]",
        active && "border-[#D4AF7A]/40 text-[#D4AF7A]",
        className
      )}
    >
      {loading ? (
        <Loader2 className={cn(iconClass, "animate-spin")} />
      ) : (
        <Heart className={iconClass} fill={active ? "currentColor" : "none"} />
      )}
    </button>
  );
}
