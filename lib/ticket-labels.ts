export const ticketStatusLabel: Record<string, string> = {
  OPEN: "باز",
  ANSWERED: "پاسخ‌داده‌شده",
  WAITING: "منتظر پاسخ شما",
  CLOSED: "بسته‌شده",
};

export const ticketStatusLabelAdmin: Record<string, string> = {
  OPEN: "باز — منتظر پاسخ",
  ANSWERED: "پاسخ داده‌شده",
  WAITING: "منتظر پاسخ مشتری",
  CLOSED: "بسته‌شده",
};

export const ticketPriorityLabel: Record<string, string> = {
  LOW: "کم",
  NORMAL: "عادی",
  HIGH: "بالا",
};

export const ticketStatusColor: Record<string, string> = {
  OPEN: "bg-amber-500/15 text-amber-400",
  ANSWERED: "bg-emerald-500/15 text-emerald-400",
  WAITING: "bg-sky-500/15 text-sky-400",
  CLOSED: "bg-white/10 text-[#8A8279]",
};

export const ticketPriorityColor: Record<string, string> = {
  LOW: "text-[#8A8279]",
  NORMAL: "text-[#D4AF7A]",
  HIGH: "text-red-400",
};
