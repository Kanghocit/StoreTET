import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { getClientIpFromHeaders } from "@/lib/client-ip";
import { recordAbuseFromHeaders } from "@/lib/abuse";
import {
  hitRateLimit,
  isRateLimited,
  RATE_LIMIT_MESSAGE,
} from "@/lib/rate-limit";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  remember: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIpFromHeaders(req.headers);
    const key = `login:ip:${ip}`;
    if (await isRateLimited(key, 8)) {
      await recordAbuseFromHeaders(req.headers, {
        path: "/api/auth/login",
        method: "POST",
        reason: "Spam đăng nhập",
      });
      return NextResponse.json(
        { ok: false, error: RATE_LIMIT_MESSAGE },
        { status: 429 },
      );
    }

    const body = await req.json().catch(() => null);

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Vui lòng nhập email và mật khẩu hợp lệ." },
        { status: 400 },
      );
    }

    const { password, remember } = parsed.data;
    const email = parsed.data.email.trim().toLowerCase();

    const user = await prisma.user.findUnique({ where: { email } });
    const passwordOk = user
      ? await bcrypt.compare(password, user.passwordHash)
      : false;
    if (!user || !passwordOk) {
      await hitRateLimit(key, 8, 15 * 60_000);
      return NextResponse.json(
        { ok: false, error: "Email hoặc mật khẩu không đúng." },
        { status: 401 },
      );
    }

    await createSession(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      { remember: remember === true },
    );

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("POST /api/auth/login error", err);
    return NextResponse.json(
      { ok: false, error: "Đã xảy ra lỗi, vui lòng thử lại sau." },
      { status: 500 },
    );
  }
}
