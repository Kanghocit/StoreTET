const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_BYTES = 10 * 1024 * 1024;
const IMAGE_UPLOAD_URL = "https://api.ankhang.name.vn/api/images";

export async function saveProductImage(file: File | null | undefined) {
  if (!file || file.size === 0) return null;

  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Ảnh chỉ nhận JPG, PNG, WEBP hoặc GIF.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Ảnh tối đa 10MB.");
  }

  const apiKey = process.env.IMAGE_UPLOAD_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Chưa cấu hình IMAGE_UPLOAD_API_KEY để lưu ảnh.");
  }

  const body = new FormData();
  body.append("file", file, file.name || "image");

  let response: Response;
  try {
    response = await fetch(IMAGE_UPLOAD_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body,
    });
  } catch {
    throw new Error("Không kết nối được máy chủ lưu ảnh.");
  }

  const payload = (await response.json().catch(() => null)) as
    | { url?: unknown; error?: unknown; message?: unknown }
    | null;

  if (!response.ok) {
    const apiError =
      (typeof payload?.message === "string" && payload.message.trim()
        ? payload.message
        : null) ??
      (typeof payload?.error === "string" && payload.error.trim()
        ? payload.error
        : null) ??
      "Không lưu được ảnh lên máy chủ.";
    throw new Error(apiError);
  }

  const url = typeof payload?.url === "string" ? payload.url.trim() : "";
  if (!url.startsWith("https://api.ankhang.name.vn/")) {
    throw new Error("Máy chủ lưu ảnh trả về đường dẫn không hợp lệ.");
  }

  return url;
}

export function getImageFile(formData: FormData) {
  const value = formData.get("image");
  if (value instanceof File) return value;
  return null;
}
