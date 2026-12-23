"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { LogOut } from "lucide-react";

type SessionInfo = {
  email: string;
  role: "USER" | "ADMIN";
} | null;

export function MobileNav({ session }: { session: SessionInfo }) {
  const pathname = usePathname();
  const items = [
    { href: "/", label: "Tra cứu", match: (path: string) => path === "/" },
    session
      ? {
          href: "/orders",
          label: "Đơn hàng",
          match: (path: string) => path.startsWith("/orders"),
        }
      : {
          href: "/login",
          label: "Đăng nhập",
          match: (path: string) => path.startsWith("/login"),
        },
    ...(session?.role === "ADMIN"
      ? [
          {
            href: "/admin",
            label: "Admin",
            match: (path: string) => path.startsWith("/admin"),
          },
        ]
      : []),
  ];

  const columns = items.length + (session ? 1 : 0);

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label="Điều hướng chính"
    >
      <div
        className="mx-auto grid h-14 max-w-6xl"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-center px-1 text-center text-xs font-medium ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
        {session ? (
          <form action={logoutAction} className="h-full">
            <button
              type="submit"
              className="flex h-full w-full flex-col items-center justify-center gap-0.5 px-1 text-center text-xs font-medium text-muted-foreground"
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
