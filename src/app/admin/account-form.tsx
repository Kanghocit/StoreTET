"use client";

import { useActionState } from "react";
import { UserPlus } from "lucide-react";
import {
  createUserAction,
  type CreateUserState,
} from "@/app/actions/users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function AccountForm() {
  const [state, action, pending] = useActionState<CreateUserState, FormData>(
    createUserAction,
    null,
  );

  return (
    <Card>
      <CardHeader>
        <h2 className="text-base font-semibold">Tạo tài khoản mới</h2>
        <p className="text-sm text-muted-foreground">
          Admin quản lý mặt hàng. Nhân viên xem và xác nhận đơn.
        </p>
      </CardHeader>
      <CardContent>
        <form action={action} className="space-y-3">
          <div className="space-y-1">
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="off"
              required
              placeholder="quanly@shop.com"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="password" className="text-sm font-medium">
              Mật khẩu
            </label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="confirmPassword" className="text-sm font-medium">
              Nhập lại mật khẩu
            </label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="role" className="text-sm font-medium">
              Vai trò
            </label>
            <select
              id="role"
              name="role"
              defaultValue="ADMIN"
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-3 text-base text-foreground shadow-sm outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] md:h-9 md:text-sm"
            >
              <option value="ADMIN">Admin</option>
              <option value="USER">Nhân viên</option>
            </select>
          </div>
          {state ? (
            <p
              className={`text-sm ${state.ok ? "text-emerald-700" : "text-destructive"}`}
              role="status"
            >
              {state.ok
                ? `Đã tạo ${state.role === "ADMIN" ? "admin" : "nhân viên"} ${state.email}.`
                : state.error}
            </p>
          ) : null}
          <Button type="submit" disabled={pending} className="w-full sm:w-auto">
            <UserPlus aria-hidden />
            {pending ? "Đang tạo..." : "Tạo tài khoản"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
