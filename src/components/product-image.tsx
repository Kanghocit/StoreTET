import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductImage({
  src,
  alt,
  size = 48,
  className,
  fill = false,
}: {
  src?: string | null;
  alt: string;
  size?: number;
  className?: string;
  fill?: boolean;
}) {
  if (!src) {
    return (
      <div
        className={cn(
          "flex shrink-0 items-center justify-center rounded-2xl border border-white/60 bg-white/40 text-muted-foreground backdrop-blur-md",
          fill && "h-full w-full",
          className,
        )}
        style={fill ? undefined : { width: size, height: size }}
        aria-hidden
      >
        <ImageIcon className="h-4 w-4" />
      </div>
    );
  }

  if (src.startsWith("blob:")) {
    return (
      // Preview local file before upload; next/image does not accept blob URLs.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        width={fill ? undefined : size}
        height={fill ? undefined : size}
        className={cn(
          "shrink-0 rounded-2xl border border-white/60 object-cover",
          fill && "h-full w-full",
          className,
        )}
      />
    );
  }

  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 45vw, 180px"
        className={cn(
          "rounded-2xl border border-white/60 object-cover",
          className,
        )}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={cn(
        "shrink-0 rounded-2xl border border-white/60 object-cover",
        className,
      )}
    />
  );
}
