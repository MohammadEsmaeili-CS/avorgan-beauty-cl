/** نرمال‌سازی شماره موبایل ایران به فرم 09xxxxxxxxx */
export function normalizePhone(input: string): string {
  let s = input.replace(/[\s\-()]/g, "").replace(/[۰-۹]/g, (d) =>
    String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))
  );
  if (s.startsWith("+98")) s = "0" + s.slice(3);
  if (s.startsWith("98") && s.length >= 12) s = "0" + s.slice(2);
  if (s.startsWith("9") && s.length === 10) s = "0" + s;
  return s;
}

export function isValidIranMobile(phone: string): boolean {
  return /^09\d{9}$/.test(normalizePhone(phone));
}
