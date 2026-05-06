import { createPortal } from "react-dom";
import { X, Plus } from "lucide-react";
import { useCreateProduct } from "~/hooks/useCreateProduct";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema, type ProductFormData } from "~/domain/product.schema";
import { UnitOfSaleInput } from "./UnitOfSaleInput";
import type { PendingImage } from "~/domain/pending-image";
import type { UnitOfSaleMap } from "~/domain/unit-of-sale";

interface CreateProductFormProps {
  isOpen: boolean;
  onClose: () => void;
  categories: string[];
  units: string[];
}

export function CreateProductForm({ isOpen, onClose, categories, units }: CreateProductFormProps) {
  const { createProduct, isLoading } = useCreateProduct();

  const {
    register,
    control,
    handleSubmit: rhfHandleSubmit,
    formState: { errors, isValid },
    reset,
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      category: "",
      description: "",
      unitOfSales: [],
    },
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "unitOfSales",
  });

  const usedUnits = fields.map((f) => f.unit);

  const onSubmit = async (data: ProductFormData) => {
    try {
      const unit_of_sale: UnitOfSaleMap = {};
      const filesByUnit: Record<string, File[]> = {};

      for (const uos of data.unitOfSales) {
        const unitFiles = uos.pendingImages.map((p: PendingImage) => p.file).filter((f): f is File => f !== null);
        filesByUnit[uos.unit] = unitFiles;
        unit_of_sale[uos.unit] = {
          price: Number(uos.price),
          stock_quantity: Number(uos.stock),
          images: unitFiles.map((_, i) => ({ url: "", alt_text: uos.pendingImages[i].alt_text })),
        };
      }

      createProduct({ name: data.name, category: data.category, description: data.description, unit_of_sale, filesByUnit });
      onClose();
      reset();
    } catch (err) {
      console.error("Failed to create product:", err);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-background border rounded-lg shadow-lg w-full max-w-lg max-h-[90vh] flex flex-col">
        {/* Fixed Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">Create New Product</h2>
          <button type="button" onClick={onClose} className="p-1 hover:bg-muted rounded">
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <form onSubmit={rhfHandleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Product Name</label>
            <input
              {...register("name")}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary ${
                errors.name ? "border-red-500" : ""
              }`}
              placeholder="Enter product name"
            />
            {errors.name && (
              <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select
              {...register("category")}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary ${
                errors.category ? "border-red-500" : ""
              }`}>
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            {errors.category && (
              <p className="text-xs text-red-500 mt-1">{errors.category.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              {...register("description")}
              rows={3}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary ${
                errors.description ? "border-red-500" : ""
              }`}
              placeholder="Enter product description"
            />
            {errors.description && (
              <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-medium">Units of Sale</h3>
            {fields.map((field, index) => (
              <UnitOfSaleInput
                key={field.id}
                control={control}
                index={index}
                canRemove={true}
                onRemove={() => remove(index)}
              />
            ))}
            {usedUnits.length < units.length && (
              <div className="flex gap-2">
                {units.filter((u) => !usedUnits.includes(u)).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => append({ unit: u, price: "", stock: "", pendingImages: [] })}
                    className="text-xs px-3 py-1 border rounded hover:bg-muted capitalize flex items-center gap-1"
                  >
                    <Plus size={12} /> {u}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex gap-3 justify-end pt-4 border-t">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md hover:bg-muted">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !isValid}
              className="px-4 py-2 bg-foreground text-background rounded-md hover:bg-foreground/90 disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? "Creating..." : <><Plus size={16} /> Create Product</>}
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>,
    document.body
  );
}