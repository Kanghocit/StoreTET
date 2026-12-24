"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { isPlausibleIp, normalizeIp } from "@/lib/client-ip";
import { blockIp, unblockIp } from "@/lib/ip-block";
import { lookupPublicIp, type IpLookupResult } from "@/lib/ip-lookup";

export type SecurityActionState =
  | { ok: true; message: string }
  | { ok: false; error: string }
  | null;

export type IpLookupState =
  | { ok: true; result: IpLookupResult }
  | { ok: false; error: string }
  | null;

export async function lookupIpAction(
  _prev: IpLookupState,
  formData: FormData,
): Promise<IpLookupState> {
  await requireAdmin();
  const ip = normalizeIp(String(formData.get("ip") ?? ""));
  if (!isPlausibleIp(ip)) {
    return { ok: false, error: "Vui lòng nhập IP hợp lệ." };
  }
  const result = await lookupPublicIp(ip);
  return { ok: true, result };
}

export async function blockIpAction(
  _prev: SecurityActionState,
  formData: FormData,
): Promise<SecurityActionState> {
  const session = await requireAdmin();
  const ip = normalizeIp(String(formData.get("ip") ?? ""));
  const reason = String(formData.get("reason") ?? "").trim();
  if (!isPlausibleIp(ip)) {
    return { ok: false, error: "Vui lòng nhập IP hợp lệ." };
  }

  try {
    await blockIp(ip, reason || "Spam request", session.email);
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Không chặn được IP.",
    };
  }

  revalidatePath("/admin/bao-mat");
  return { ok: true, message: `Đã chặn ${ip}.` };
}

export async function unblockIpAction(formData: FormData) {
  await requireAdmin();
  const ip = normalizeIp(String(formData.get("ip") ?? ""));
  if (!isPlausibleIp(ip)) return;
  await unblockIp(ip);
  revalidatePath("/admin/bao-mat");
}
