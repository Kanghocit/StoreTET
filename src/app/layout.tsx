import type { Metadata, Viewport } from "next";
import { Geist_Mono, Nunito_Sans, Rubik } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { MobileNav } from "@/app/components/mobile-nav";
import { LogOut } from "lucide-react";

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito-sans",
  subsets: ["latin", "vietnamese"],
});

const rubik = Rubik({
  variable: "--font-rubik",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KhangStore - Tra cứu giá & tính tiền",
  description:
    "Tra cứu giá sản phẩm, tính tiền đơn hàng và quản lý mặt hàng với phân quyền admin/user.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F8FAFC",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();
  return (
    <html
      lang="vi"
      className={`${nunitoSans.variable} ${rubik.variable} ${geistMono.variable} h-dvh antialiased`}
    >
      <body className="flex h-dvh flex-col overflow-hidden bg-background text-foreground">
        <div className="flex min-h-0 flex-1 flex-col pt-[env(safe-area-inset-top)]">
          <header className="sticky top-0 z-40 shrink-0 border-b border-border bg-card">
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3">
              <Link href="/" className="flex min-h-11 items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
                  KS
                </span>
                <span className="flex flex-col">
                  <span className="font-heading text-sm font-semibold tracking-tight sm:text-base">
                    KhangStore
                  </span>
                  <span className="hidden text-[11px] text-muted-foreground sm:block">
                    Tra cứu giá và tính tiền
                  </span>
                </span>
              </Link>
              <nav className="hidden items-center gap-2 text-sm font-medium text-foreground md:flex">
                <Link
                  href="/"
                  className="rounded-md px-3 py-1 transition-colors duration-200 hover:bg-muted"
                >
                  Tra cứu
                </Link>
                <SessionNav session={session} />
              </nav>
            </div>
          </header>
          <main className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col overflow-y-auto px-3 py-4 pb-24 sm:px-4 md:py-6 md:pb-6 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {children}
          </main>
          <footer className="z-40 hidden shrink-0 border-t border-border bg-card py-3 text-center text-xs text-muted-foreground md:block">
            © {new Date().getFullYear()} KhangStore
          </footer>
          <MobileNav
            session={
              session ? { email: session.email, role: session.role } : null
            }
          />
        </div>
      </body>
    </html>
  );
}

function SessionNav({
  session,
}: {
  session: Awaited<ReturnType<typeof getSession>>;
}) {
  if (!session) {
    return (
      <Link
        href="/login"
        className="rounded-md px-3 py-1.5 transition-colors duration-200 hover:bg-muted"
      >
        Đăng nhập
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/orders"
        className="rounded-md px-3 py-1.5 transition-colors duration-200 hover:bg-muted"
      >
        Đơn hàng
      </Link>
      {session.role === "ADMIN" ? (
        <Link
          href="/admin"
          className="rounded-md px-3 py-1.5 transition-colors duration-200 hover:bg-muted"
        >
          Admin
        </Link>
      ) : null}
      <span className="hidden text-muted-foreground sm:inline">
        {session.email}
      </span>
      <form action={logoutAction}>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs text-foreground transition-colors duration-200 hover:bg-muted"
        >
          <LogOut className="size-3.5" aria-hidden />
          Đăng xuất
        </button>
      </form>
    </div>
  );
}
