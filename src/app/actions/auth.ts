"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { clearSession, createSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getClientIpFromHeaders } from "@/lib/client-ip";
import { recordAbuseFromHeaders } from "@/lib/abuse";
import {
  hitRateLimit,
  isRateLimited,
  RATE_LIMIT_MESSAGE,
} from "@/lib/rate-limit";

export type LoginState = { error: string | null };

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  next: z.string().optional(),
});

function safeNext(next?: string) {
  if (!next) return "/";
  if (!next.startsWith("/")) return "/";
  if (next.startsWith("//")) return "/";
  return next;
}

export async function loginAction(_prev: LoginState, formData: FormData) {
  const headerList = await headers();
  const ip = getClientIpFromHeaders(headerList);
  const key = `login:ip:${ip}`;
  if (await isRateLimited(key, 8)) {
    await recordAbuseFromHeaders(headerList, {
      path: "/login",
      method: "POST",
      reason: "Spam đăng nhập",
    });
    return { error: RATE_LIMIT_MESSAGE };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next"),
  });

  if (!parsed.success) {
    return { error: "Vui lòng nhập email và mật khẩu hợp lệ." };
  }

  const { password, next } = parsed.data;
  const email = parsed.data.email.trim().toLowerCase();
  const remember = formData.get("remember") === "on";
  const user = await prisma.user.findUnique({ where: { email } });
  const passwordOk = user
    ? await bcrypt.compare(password, user.passwordHash)
    : false;

  if (!user || !passwordOk) {
    await hitRateLimit(key, 8, 15 * 60_000);
    return { error: "Email hoặc mật khẩu không đúng." };
  }

  await createSession(
    { userId: user.id, email: user.email, role: user.role },
    { remember },
  );
  redirect(safeNext(next));
}

export async function logoutAction() {
  await clearSession();
  redirect("/");
}
