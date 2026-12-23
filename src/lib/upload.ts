import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 2 * 1024 * 1024;

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function saveProductImage(file: File | null | undefined) {
  if (!file || file.size === 0) return null;

  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Ảnh chỉ nhận JPG, PNG hoặc WEBP.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Ảnh tối đa 2MB.");
  }

  const ext = EXT_BY_TYPE[file.type] ?? "jpg";
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads", "products");
  await mkdir(dir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), buffer);
  return `/uploads/products/${filename}`;
}

export function getImageFile(formData: FormData) {
  const value = formData.get("image");
  if (value instanceof File) return value;
  return null;
}
