export function normalizeIp(value: string) {
  return value.trim().replace(/^::ffff:/i, "");
}

export function isPlausibleIp(value: string) {
  const ip = normalizeIp(value);
  if (!ip || ip === "unknown") return false;
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(ip)) {
    return ip.split(".").every((part) => {
      const n = Number(part);
      return n >= 0 && n <= 255;
    });
  }
  return ip.includes(":") && /^[0-9a-f:]+$/i.test(ip);
}

export function isPrivateIp(value: string) {
  const ip = normalizeIp(value).toLowerCase();
  if (!ip || ip === "unknown" || ip === "localhost" || ip === "::1") return true;
  if (ip.startsWith("127.") || ip.startsWith("10.") || ip.startsWith("192.168.")) {
    return true;
  }
  if (ip.startsWith("169.254.") || ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("fe80:")) {
    return true;
  }
  const match = ip.match(/^172\.(\d+)\./);
  if (match) {
    const second = Number(match[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}

export function getClientIpFromHeaders(headerList: Headers) {
  const candidates = [
    headerList.get("x-vercel-forwarded-for"),
    headerList.get("cf-connecting-ip"),
    headerList.get("x-forwarded-for")?.split(",")[0],
    headerList.get("x-real-ip"),
  ];

  for (const candidate of candidates) {
    const ip = candidate ? normalizeIp(candidate) : "";
    if (isPlausibleIp(ip)) return ip;
  }

  return "unknown";
}

export function getRequestGeoFromHeaders(headerList: Headers) {
  const country =
    headerList.get("x-vercel-ip-country")?.trim() ||
    headerList.get("cf-ipcountry")?.trim() ||
    null;
  const city = headerList.get("x-vercel-ip-city")?.trim() || null;
  return {
    country: country && country !== "ZZ" ? country : null,
    city: city ? decodeURIComponent(city) : null,
  };
}
