import { isPlausibleIp, isPrivateIp, normalizeIp } from "@/lib/client-ip";

export type IpLookupResult = {
  ip: string;
  privateIp: boolean;
  country: string | null;
  region: string | null;
  city: string | null;
  isp: string | null;
  org: string | null;
  asn: string | null;
  proxy: boolean | null;
  hosting: boolean | null;
  mobile: boolean | null;
  whoisUrl: string;
  note: string;
};

export async function lookupPublicIp(ip: string): Promise<IpLookupResult> {
  const normalized = normalizeIp(ip);
  const whoisUrl = `https://rdap.org/ip/${encodeURIComponent(normalized)}`;

  if (!isPlausibleIp(normalized)) {
    return emptyResult(normalized, whoisUrl, "IP không hợp lệ nên không tra cứu được.");
  }

  if (isPrivateIp(normalized)) {
    return emptyResult(
      normalized,
      whoisUrl,
      "Đây là IP nội bộ hoặc máy local, không truy ra người dùng trên internet được.",
    );
  }

  try {
    const response = await fetch(`https://ipwho.is/${encodeURIComponent(normalized)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    const data = (await response.json()) as {
      success?: boolean;
      country?: string;
      region?: string;
      city?: string;
      connection?: { isp?: string; org?: string; asn?: number };
      type?: string;
    };

    if (!response.ok || data.success === false) {
      return emptyResult(
        normalized,
        whoisUrl,
        "Không lấy được thông tin mạng công khai của IP này.",
      );
    }

    return {
      ip: normalized,
      privateIp: false,
      country: data.country ?? null,
      region: data.region ?? null,
      city: data.city ?? null,
      isp: data.connection?.isp ?? null,
      org: data.connection?.org ?? null,
      asn: data.connection?.asn != null ? String(data.connection.asn) : null,
      proxy: null,
      hosting: data.type === "hosting" ? true : null,
      mobile: data.type === "mobile" ? true : null,
      whoisUrl,
      note: "IP chỉ cho biết nhà mạng và khu vực gần đúng. Muốn biết thuê bao cụ thể phải nhờ nhà mạng hoặc cơ quan chức năng. Nếu không truy được thì chặn IP.",
    };
  } catch {
    return emptyResult(
      normalized,
      whoisUrl,
      "Tra cứu IP đang lỗi. Có thể chặn IP nếu request spam vẫn tiếp diễn.",
    );
  }
}

function emptyResult(ip: string, whoisUrl: string, note: string): IpLookupResult {
  return {
    ip,
    privateIp: isPrivateIp(ip),
    country: null,
    region: null,
    city: null,
    isp: null,
    org: null,
    asn: null,
    proxy: null,
    hosting: null,
    mobile: null,
    whoisUrl,
    note,
  };
}
