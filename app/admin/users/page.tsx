"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Users } from "lucide-react";

type Row = {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  role?: string;
  createdAt: string;
  ordersCount: number;
};

type Staff = {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  role: string;
  createdAt: string;
};

const roleLabel: Record<string, string> = {
  USER: "مشتری",
  ADMIN: "مدیر",
  SUPPORT: "پشتیبان",
};

export default function AdminUsersPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<Row[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [msg, setMsg] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = () =>
    fetch("/api/admin/users")
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/admin");
          return;
        }
        const data = await r.json();
        setUsers(data.users || []);
        setStaff(data.staff || []);
        setTotalUsers(data.totalUsers || 0);
        setTotalOrders(data.totalOrders || 0);
      })
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, [router]);

  const setRole = async (userId: string, role: string) => {
    setBusyId(userId);
    setMsg("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "خطا");
        return;
      }
      setMsg("نقش ذخیره شد ✓");
      await load();
    } catch {
      setMsg("خطای شبکه");
    } finally {
      setBusyId("");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <Users className="h-6 w-6 text-[#D4AF7A]" />
        <h1 className="text-xl font-bold text-[#F5F0EB] sm:text-2xl">
          مشتریان و نقش‌ها
        </h1>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-4 sm:p-5">
          <p className="text-sm text-[#8A8279]">تعداد اعضا</p>
          <p className="mt-1 text-2xl font-bold text-[#D4AF7A] sm:text-3xl">
            {totalUsers}
          </p>
        </div>
        <div className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-4 sm:p-5">
          <p className="text-sm text-[#8A8279]">کل سفارش‌ها (سایت)</p>
          <p className="mt-1 text-2xl font-bold text-[#D4AF7A] sm:text-3xl">
            {totalOrders}
          </p>
        </div>
      </div>

      {msg && <p className="mb-4 text-sm text-emerald-400">{msg}</p>}

      <h2 className="mb-3 text-sm font-semibold text-[#D4AF7A]">
        کارکنان پنل (مدیر / پشتیبان)
      </h2>
      <p className="mb-4 text-xs text-[#8A8279]">
        برای افزودن ادمین: از جدول مشتریان زیر، نقش را به «مدیر» یا «پشتیبان»
        تغییر دهید. پشتیبان فقط سفارش و تیکت می‌بیند. ورود با همان موبایل/رمز
        مشتری انجام می‌شود.
      </p>

      {staff.length === 0 ? (
        <div className="mb-8 rounded-2xl border border-dashed border-[#D4AF7A]/20 py-8 text-center text-sm text-[#8A8279]">
          هنوز نقش کارکنان تعریف نشده — فقط ورود با رمز ADMIN_PASSWORD فعال است.
        </div>
      ) : (
        <div className="mb-8 overflow-x-auto rounded-2xl border border-[#D4AF7A]/15">
          <table className="w-full min-w-[480px] text-right text-sm">
            <thead className="bg-[#1A1715] text-[#8A8279]">
              <tr>
                <th className="px-4 py-3 font-medium">نام</th>
                <th className="px-4 py-3 font-medium">موبایل</th>
                <th className="px-4 py-3 font-medium">نقش</th>
                <th className="px-4 py-3 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((u) => (
                <tr
                  key={u.id}
                  className="border-t border-[#D4AF7A]/10 text-[#F5F0EB]"
                >
                  <td className="px-4 py-3">{u.name || "—"}</td>
                  <td className="px-4 py-3 font-mono" dir="ltr">
                    {u.phone || "—"}
                  </td>
                  <td className="px-4 py-3 text-[#D4AF7A]">
                    {roleLabel[u.role] || u.role}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => setRole(u.id, "USER")}
                      className="text-xs text-[#8A8279] hover:text-red-400 disabled:opacity-50"
                    >
                      حذف نقش
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="mb-3 text-sm font-semibold text-[#D4AF7A]">مشتریان</h2>

      {users.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF7A]/20 py-14 text-center text-[#8A8279]">
          هنوز عضوی ثبت‌نام نکرده است.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#D4AF7A]/15">
          <table className="w-full min-w-[560px] text-right text-sm">
            <thead className="bg-[#1A1715] text-[#8A8279]">
              <tr>
                <th className="px-4 py-3 font-medium">نام</th>
                <th className="px-4 py-3 font-medium">موبایل</th>
                <th className="px-4 py-3 font-medium">خرید</th>
                <th className="px-4 py-3 font-medium">نقش</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr
                  key={u.id}
                  className="border-t border-[#D4AF7A]/10 text-[#F5F0EB]"
                >
                  <td className="px-4 py-3">{u.name || "—"}</td>
                  <td className="px-4 py-3 font-mono" dir="ltr">
                    {u.phone || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-[#D4AF7A]/15 px-2.5 py-0.5 text-[#D4AF7A]">
                      {u.ordersCount}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      disabled={busyId === u.id}
                      defaultValue="USER"
                      onChange={(e) => {
                        if (e.target.value !== "USER") {
                          setRole(u.id, e.target.value);
                        }
                      }}
                      className="rounded-lg border border-[#D4AF7A]/20 bg-[#0F0D0C] px-2 py-1.5 text-xs text-[#F5F0EB] outline-none"
                    >
                      <option value="USER">مشتری</option>
                      <option value="SUPPORT">پشتیبان</option>
                      <option value="ADMIN">مدیر</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
