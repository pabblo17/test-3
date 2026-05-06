import { useState } from "react";
import type { ProductImage } from "~/domain/product-image";

interface ProductImageProps {
  images: ProductImage[];
}

export function ProductImage({ images }: ProductImageProps) {
  const [index, setIndex] = useState(0);
  const image = images[index];

  return (
    <div className="aspect-square bg-muted w-full relative">
      <img
        src={image.url}
        alt={image.alt_text}
        className="h-full w-full object-cover"
      />
      {index > 0 && (
        <button onClick={() => setIndex(i => i - 1)}
          className="absolute left-1 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full w-5 h-5 flex items-center justify-center">‹</button>
      )}
      {index < images.length - 1 && (
        <button onClick={() => setIndex(i => i + 1)}
          className="absolute right-1 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full w-5 h-5 flex items-center justify-center">›</button>
      )}
    </div>
  );
}
