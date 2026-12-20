"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Users } from "lucide-react";

type Row = {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  createdAt: string;
  ordersCount: number;
};

export default function AdminUsersPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<Row[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);

  useEffect(() => {
    fetch("/api/admin/users")
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/admin");
          return;
        }
        const data = await r.json();
        setUsers(data.users || []);
        setTotalUsers(data.totalUsers || 0);
        setTotalOrders(data.totalOrders || 0);
      })
      .finally(() => setLoading(false));
  }, [router]);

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
        <h1 className="text-xl font-bold text-[#F5F0EB] sm:text-2xl">مشتریان</h1>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-4 sm:p-5">
          <p className="text-sm text-[#8A8279]">تعداد اعضا</p>
          <p className="mt-1 text-2xl font-bold text-[#D4AF7A] sm:text-3xl">{totalUsers}</p>
        </div>
        <div className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-4 sm:p-5">
          <p className="text-sm text-[#8A8279]">کل سفارش‌ها (سایت)</p>
          <p className="mt-1 text-2xl font-bold text-[#D4AF7A] sm:text-3xl">{totalOrders}</p>
        </div>
      </div>

      {users.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF7A]/20 py-14 text-center text-[#8A8279]">
          هنوز عضوی ثبت‌نام نکرده است.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#D4AF7A]/15">
          <table className="w-full min-w-[520px] text-right text-sm">
            <thead className="bg-[#1A1715] text-[#8A8279]">
              <tr>
                <th className="px-4 py-3 font-medium">نام</th>
                <th className="px-4 py-3 font-medium">موبایل</th>
                <th className="px-4 py-3 font-medium">تعداد خرید</th>
                <th className="px-4 py-3 font-medium">عضویت</th>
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
                  <td className="px-4 py-3 text-[#8A8279]">
                    {new Date(u.createdAt).toLocaleDateString("fa-IR")}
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
