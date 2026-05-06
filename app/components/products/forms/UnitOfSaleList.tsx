import { X } from "lucide-react";

interface ExistingImage {
  url: string;
  alt_text: string;
}

interface UnitOfSaleListProps {
  images: ExistingImage[];
  onRemove?: (index: number) => void;
}

export function UnitOfSaleList({ images, onRemove }: UnitOfSaleListProps) {
  if (images.length === 0) return null;

  return (
    <div className="space-y-2 mt-3">
      <p className="text-xs font-medium">Existing Images ({images.length})</p>
      {images.map((image, index) => (
        <div key={`${image.url}-${index}`} className="flex items-center gap-2 border rounded p-2 bg-muted/30">
          <img
            src={image.url}
            alt={image.alt_text}
            className="w-12 h-12 object-cover rounded"
          />
          <input
            type="text"
            value={image.alt_text}
            disabled
            className="flex-1 px-2 py-1 border rounded text-xs bg-muted"
            placeholder="Alt text"
          />
          {onRemove && (
            <button
              type="button"
              onClick={() => onRemove(index)}
              className="p-1 hover:bg-muted rounded text-red-500"
            >
              <X size={12} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
