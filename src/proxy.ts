import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { recordAbuseFromHeaders } from "@/lib/abuse";
import { getClientIpFromHeaders } from "@/lib/client-ip";
import { isIpBlocked } from "@/lib/ip-block";

const SESSION_COOKIE = "session";
const GLOBAL_LIMIT = 180;
const GLOBAL_WINDOW_MS = 60_000;

const globalHits = new Map<string, { count: number; resetAt: number }>();
const loggedWindows = new Set<string>();

function getSecretKey() {
  const secret = process.env.AUTH_SECRET ?? "dev-secret-change-me";
  return new TextEncoder().encode(secret);
}

function isAdminBypassPath(pathname: string) {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/api/auth/")
  );
}

async function isAdminRequest(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload.role === "ADMIN";
  } catch {
    return false;
  }
}

function hitGlobalLimit(ip: string) {
  const now = Date.now();
  const current = globalHits.get(ip);
  if (!current || current.resetAt <= now) {
    globalHits.set(ip, { count: 1, resetAt: now + GLOBAL_WINDOW_MS });
    return { limited: false, windowId: `${ip}:${now + GLOBAL_WINDOW_MS}` };
  }
  current.count += 1;
  return {
    limited: current.count > GLOBAL_LIMIT,
    windowId: `${ip}:${current.resetAt}`,
  };
}

function blockedResponse() {
  return new NextResponse(
    "IP này đã bị chặn vì gửi quá nhiều request lên KhangStore.",
    {
      status: 403,
      headers: { "content-type": "text/plain; charset=utf-8" },
    },
  );
}

export async function proxy(req: NextRequest) {
  const ip = getClientIpFromHeaders(req.headers);
  const pathname = req.nextUrl.pathname;
  const adminBypass = isAdminBypassPath(pathname) || (await isAdminRequest(req));

  if (!adminBypass && (await isIpBlocked(ip))) {
    return blockedResponse();
  }

  if (!adminBypass) {
    const global = hitGlobalLimit(ip);
    if (global.limited) {
      if (!loggedWindows.has(global.windowId)) {
        loggedWindows.add(global.windowId);
        await recordAbuseFromHeaders(req.headers, {
          path: pathname,
          method: req.method,
          reason: "Vượt giới hạn request toàn site",
        });
      }
      return NextResponse.json(
        { error: "Bạn thao tác quá nhanh, vui lòng thử lại sau." },
        { status: 429 },
      );
    }
  }

  const needsAuth =
    pathname.startsWith("/admin") || pathname.startsWith("/orders");
  if (!needsAuth) return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    const isAdminRoute = pathname.startsWith("/admin");
    if (isAdminRoute && payload.role !== "ADMIN") {
      const url = req.nextUrl.clone();
      url.pathname = "/";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  } catch {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
