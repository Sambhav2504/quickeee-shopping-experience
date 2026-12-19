import { useState } from "react";
import { ImageOff } from "lucide-react";

type ProductImageProps = {
  src: string;
  alt: string;
  brand?: string;
  className?: string;
  eager?: boolean;
};

export function ProductImage({
  src,
  alt,
  brand,
  className = "",
  eager = false,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-[#ECEAE3] p-4 text-center text-[var(--text-secondary)] ${className}`}
      >
        <ImageOff className="h-6 w-6 opacity-60" aria-hidden="true" />
        <span className="text-xs font-medium">{brand ?? "Quickeee"}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover object-center ${className}`}
    />
  );
}
