import { isAdminAuthenticated } from "@/lib/admin-auth";
import { AdminNav } from "@/components/AdminNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authed = await isAdminAuthenticated();

  return (
    <div className="min-h-screen bg-[#0B0A09]">
      {authed && <AdminNav />}
      <div
        className={`mx-auto max-w-6xl px-4 py-6 sm:py-8 ${
          authed ? "pb-24 md:pb-8" : ""
        }`}
      >
        {children}
      </div>
    </div>
  );
}
