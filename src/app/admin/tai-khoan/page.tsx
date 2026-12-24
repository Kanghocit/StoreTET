import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AccountForm } from "../account-form";
import { formatVnDateTime } from "@/lib/datetime";

export default async function AdminAccountsPage() {
  await requireAdmin();

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin" className="text-sm text-primary hover:underline">
          ← Về quản trị
        </Link>
        <h1 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
          Tài khoản
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tạo thêm tài khoản admin hoặc nhân viên. Khách mua hàng không cần tài khoản.
        </p>
      </div>

      <AccountForm />

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold">Danh sách tài khoản</h2>
        </CardHeader>
        <CardContent className="space-y-3">
          {users.map((user) => (
            <div
              key={user.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3"
            >
              <div>
                <p className="font-medium">{user.email}</p>
                <p className="text-sm text-muted-foreground">
                  Tạo lúc {formatVnDateTime(user.createdAt)}
                </p>
              </div>
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                {user.role === "ADMIN" ? "Admin" : "Nhân viên"}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
