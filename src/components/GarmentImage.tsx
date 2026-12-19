import { useState } from "react";
import { Shirt } from "lucide-react";

interface GarmentImageProps {
  src: string;
  alt: string;
  className?: string;
  isCatalogWhite?: boolean;
}

export function GarmentImage({
  src,
  alt,
  className = "",
  isCatalogWhite = true,
}: GarmentImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-[#EAE1D3] text-[#7A6858] p-4 ${className}`}
      >
        <Shirt className="w-8 h-8 opacity-60" />
        <span className="text-xs text-center line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full ${
        isCatalogWhite ? "object-contain bg-white" : "object-cover bg-[#EAE1D3]"
      } ${className}`}
    />
  );
}
