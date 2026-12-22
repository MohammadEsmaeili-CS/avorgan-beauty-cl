import { ShieldCheck, Truck, RotateCcw, Sparkles } from "lucide-react";

const items = [
  {
    icon: ShieldCheck,
    title: "اصالت کالا",
    desc: "محصولات رسمی آوُرگان با ضمانت کیفیت",
  },
  {
    icon: Truck,
    title: "ارسال سراسری",
    desc: "ارسال به سراسر ایران — رایگان بالای ۲ میلیون",
  },
  {
    icon: RotateCcw,
    title: "مرجوعی آسان",
    desc: "تا ۷ روز در صورت مشکل بسته‌بندی یا ارسال",
  },
  {
    icon: Sparkles,
    title: "پشتیبانی واقعی",
    desc: "راهنمایی انتخاب و مصرف از طریق تماس / واتساپ",
  },
];

export function TrustStrip() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      {items.map((it) => (
        <div
          key={it.title}
          className="rounded-2xl border border-[#D4AF7A]/12 bg-[#1A1715]/40 p-4 text-center sm:p-5"
        >
          <it.icon className="mx-auto mb-2 h-5 w-5 text-[#D4AF7A]" />
          <p className="text-sm font-medium text-[#F5F0EB]">{it.title}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-[#8A8279] sm:text-xs">
            {it.desc}
          </p>
        </div>
      ))}
    </div>
  );
}
