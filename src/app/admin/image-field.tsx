"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { ProductImage } from "@/components/product-image";

export function ImageField({
  name = "image",
  currentUrl,
  form,
  size = 40,
}: {
  name?: string;
  currentUrl?: string | null;
  form?: string;
  size?: number;
}) {
  const [preview, setPreview] = useState<string | null>(currentUrl ?? null);

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <ProductImage src={preview} alt="Ảnh sản phẩm" size={size} />
      <Input
        form={form}
        name={name}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="min-w-0 cursor-pointer text-xs"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) {
            setPreview(currentUrl ?? null);
            return;
          }
          setPreview(URL.createObjectURL(file));
        }}
      />
    </div>
  );
}
