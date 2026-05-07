import { useController } from "react-hook-form";
import { Trash2 } from "lucide-react";
import { ImageUpload } from "./ImageUpload";
import { UnitOfSaleList } from "./UnitOfSaleList";
import type { Control, FieldPath } from "react-hook-form";
import { type ProductFormData } from "~/domain/product.schema";
import type { ProductImageUpload } from "~/domain/product-image-upload";
import { getUnitOfSaleLabel } from "~/constants/constants";

interface UnitOfSaleInputProps {
  control: Control<ProductFormData>;
  index: number;
  canRemove: boolean;
  onRemove: () => void;
  existingImages?: { url: string; alt_text: string }[];
  onExistingImageRemove?: (index: number) => void;
}

export function UnitOfSaleInput({ control, index, canRemove, onRemove, existingImages, onExistingImageRemove }: UnitOfSaleInputProps) {
  const unitField = useController({
    control,
    name: `unitOfSales.${index}.unit` as FieldPath<ProductFormData>,
  });

  const priceField = useController({
    control,
    name: `unitOfSales.${index}.price` as FieldPath<ProductFormData>,
  });

  const stockField = useController({
    control,
    name: `unitOfSales.${index}.stock` as FieldPath<ProductFormData>,
  });

  const imagesField = useController({
    control,
    name: `unitOfSales.${index}.imageUploads` as FieldPath<ProductFormData>,
  });

  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium capitalize">{getUnitOfSaleLabel(unitField.field.value as any)}</span>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-red-500 hover:text-red-600 p-1 rounded hover:bg-red-50"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1">Price</label>
          <input
            type="number"
            step="0.01"
            {...priceField.field}
            className={`w-full px-2 py-1 border rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary ${priceField.fieldState.error ? "border-red-500" : ""}`}
            placeholder="0.00"
          />
          {priceField.fieldState.error && <p className="text-xs text-red-500 mt-1">{priceField.fieldState.error.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Stock</label>
          <input
            type="number"
            {...stockField.field}
            className={`w-full px-2 py-1 border rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary ${stockField.fieldState.error ? "border-red-500" : ""}`}
            placeholder="0"
          />
          {stockField.fieldState.error && <p className="text-xs text-red-500 mt-1">{stockField.fieldState.error.message}</p>}
        </div>
      </div>

      <div>
        <h5 className="text-xs font-medium mb-2">Images</h5>
        {existingImages && existingImages.length > 0 && (
          <UnitOfSaleList
            images={existingImages}
            onRemove={onExistingImageRemove}
          />
        )}
        <ImageUpload
          initialImages={imagesField.field.value as ProductImageUpload[]}
          onImagesChanged={(images) => imagesField.field.onChange(images)}
          uploadId={`file-upload-${index}`}
        />
      </div>
    </div>
  );
}
