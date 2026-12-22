import {
  Package,
  ShoppingBag,
  Users,
  MessageSquare,
  Ticket,
  Settings,
  LayoutDashboard,
  Layers,
} from "lucide-react";

export const ADMIN_NAV = [
  {
    href: "/admin",
    label: "داشبورد",
    short: "خانه",
    desc: "نمای کلی پنل",
    icon: LayoutDashboard,
  },
  {
    href: "/admin/products",
    label: "محصولات",
    short: "کالا",
    desc: "افزودن، ویرایش، موجودی و تصاویر",
    icon: Package,
  },
  {
    href: "/admin/collections",
    label: "مجموعه‌ها",
    short: "مجموعه",
    desc: "صفحه اختصاصی برای خانواده‌های محصول",
    icon: Layers,
  },
  {
    href: "/admin/orders",
    label: "سفارش‌ها",
    short: "سفارش",
    desc: "جزئیات، آدرس و تغییر وضعیت",
    icon: ShoppingBag,
  },
  {
    href: "/admin/users",
    label: "مشتریان",
    short: "مشتری",
    desc: "اعضا، موبایل و تعداد خرید",
    icon: Users,
  },
  {
    href: "/admin/reviews",
    label: "نظرات",
    short: "نظر",
    desc: "تأیید، مخفی و حذف نظرات",
    icon: MessageSquare,
  },
  {
    href: "/admin/coupons",
    label: "تخفیف",
    short: "تخفیف",
    desc: "کدهای تخفیف درصدی و مبلغی",
    icon: Ticket,
  },
  {
    href: "/admin/settings",
    label: "تنظیمات",
    short: "تنظیم",
    desc: "تماس، سئو و اطلاعات سایت",
    icon: Settings,
  },
] as const;
