"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { LogOut, Package, Shield, Store, UserRound } from "lucide-react";

type SessionInfo = {
  email: string;
  role: "USER" | "ADMIN";
} | null;

export function MobileNav({ session }: { session: SessionInfo }) {
  const pathname = usePathname();
  const items = [
    {
      href: "/",
      label: "Cửa hàng",
      icon: Store,
      match: (path: string) => path === "/",
    },
    {
      href: "/don-hang",
      label: "Đơn của tôi",
      icon: Package,
      match: (path: string) => path.startsWith("/don-hang"),
    },
    ...(session
      ? [
          {
            href: "/orders",
            label: "Đơn hàng",
            icon: Package,
            match: (path: string) => path.startsWith("/orders"),
          },
        ]
      : [
          {
            href: "/login",
            label: "Đăng nhập",
            icon: UserRound,
            match: (path: string) => path.startsWith("/login"),
          },
        ]),
    ...(session?.role === "ADMIN"
      ? [
          {
            href: "/admin",
            label: "Admin",
            icon: Shield,
            match: (path: string) => path.startsWith("/admin"),
          },
        ]
      : []),
  ];

  const columns = items.length + (session ? 1 : 0);

  return (
    <nav
      className="glass-strong z-40 mx-3 mb-[calc(0.55rem+env(safe-area-inset-bottom))] shrink-0 rounded-[1.6rem] md:hidden"
      aria-label="Điều hướng chính"
    >
      <div
        className="mx-auto grid h-14 max-w-6xl"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 px-1 text-center text-[11px] font-medium ${
                active ? "text-cta" : "text-muted-foreground"
              }`}
            >
              <Icon className="size-4" aria-hidden />
              {item.label}
            </Link>
          );
        })}
        {session ? (
          <form action={logoutAction} className="h-full">
            <button
              type="submit"
              className="flex h-full w-full flex-col items-center justify-center gap-0.5 px-1 text-center text-[11px] font-medium text-muted-foreground transition-all duration-150 active:scale-95 active:brightness-95"
            >
              <LogOut className="size-4" aria-hidden />
              Đăng xuất
            </button>
          </form>
        ) : null}
      </div>
    </nav>
  );
}
