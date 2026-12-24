import type { Metadata, Viewport } from "next";
import { Geist_Mono, Nunito_Sans, Rubik } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { MobileNav } from "@/app/components/mobile-nav";
import { LogOut } from "lucide-react";
import { vnYear } from "@/lib/datetime";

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
  title: "KStore - Cửa hàng tạp hóa",
  description: "Xem sản phẩm, combo, đặt hàng nhận tại shop hoặc ship tận nhà.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F4F7FB",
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
      <body className="flex h-dvh flex-col overflow-hidden text-foreground">
        <div className="flex min-h-0 flex-1 flex-col pt-[env(safe-area-inset-top)]">
          <header className="glass sticky top-0 z-40 shrink-0 border-x-0 border-t-0">
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3">
              <Link href="/" className="flex min-h-11 items-center gap-2">
                <span className="brand-fill inline-flex h-8 w-8 items-center justify-center rounded-xl text-xs font-semibold text-primary-foreground">
                  KS
                </span>
                <span className="flex flex-col">
                  <span className="font-heading text-sm font-semibold tracking-tight sm:text-base">
                    KStore
                  </span>
                  <span className="hidden text-[11px] text-muted-foreground sm:block">
                    Cửa hàng tạp hóa
                  </span>
                </span>
              </Link>
              <nav className="hidden items-center gap-2 text-sm font-medium text-foreground md:flex">
                <Link
                  href="/"
                  className="rounded-full px-3 py-1 transition-colors duration-200 hover:bg-white/50"
                >
                  Cửa hàng
                </Link>
                <Link
                  href="/don-hang"
                  className="rounded-full px-3 py-1 transition-colors duration-200 hover:bg-white/50"
                >
                  Đơn của tôi
                </Link>
                <SessionNav session={session} />
              </nav>
            </div>
          </header>
          <main className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col overflow-y-auto px-3 py-4 sm:px-4 md:py-6 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {children}
          </main>
          <div id="mobile-cart-slot" className="shrink-0 md:hidden" />
          <footer className="glass z-40 hidden shrink-0 border-x-0 border-b-0 py-3 text-center text-xs text-muted-foreground md:block">
            © {vnYear()} KStore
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
        className="rounded-full px-3 py-1.5 transition-colors duration-200 hover:bg-white/50"
      >
        Đăng nhập
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/orders"
        className="rounded-full px-3 py-1.5 transition-colors duration-200 hover:bg-white/50"
      >
        Đơn hàng
      </Link>
      {session.role === "ADMIN" ? (
        <Link
          href="/admin"
          className="rounded-full px-3 py-1.5 transition-colors duration-200 hover:bg-white/50"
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
          className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/50 px-3 py-1.5 text-xs text-foreground backdrop-blur-md transition-all duration-150 hover:bg-white/70 active:scale-95 active:brightness-95"
        >
          <LogOut className="size-3.5" aria-hidden />
          Đăng xuất
        </button>
      </form>
    </div>
  );
}
