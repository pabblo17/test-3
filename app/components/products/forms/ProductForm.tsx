import { createPortal } from "react-dom";
import { X, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useCreateProduct } from "~/hooks/useCreateProduct";
import { useEditProduct } from "~/hooks/useEditProduct";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema, editProductSchema, unitOfSaleMapSchema, type ProductFormData } from "~/domain/product.schema";
import { UnitOfSaleInput } from "./UnitOfSaleInput";
import type { ProductImageUpload } from "~/domain/product-image-upload";
import type { UnitOfSaleMap, Product } from "~/domain/product";
import { getCategoryKeys, getCategoryLabel, getUnitOfSaleKeys, getUnitOfSaleLabel } from "~/constants/constants";
import type { Category } from "~/constants/constants";

interface ProductFormProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product;
}

export function ProductForm({ isOpen, onClose, product }: ProductFormProps) {
  const { createProduct, isLoading: isCreating } = useCreateProduct();
  const { editProduct, isLoading: isEditing } = useEditProduct();
  const isEdit = !!product;
  const isLoading = isCreating || isEditing;
  const [submitError, setSubmitError] = useState("");

  const {
    register,
    control,
    handleSubmit: rhfHandleSubmit,
    formState: { errors, isValid },
    reset,
  } = useForm<ProductFormData>({
    resolver: zodResolver(isEdit ? editProductSchema : productSchema),
    defaultValues: { name: "", category: 0, description: "", unitOfSales: [] },
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({ control, name: "unitOfSales" });
  const usedUnits = fields.map((f) => f.unit);

  useEffect(() => {
    if (!isOpen) return;
    if (product) {
      reset({
        name: product.name,
        category: product.category as any,
        description: product.description,
        unitOfSales: Object.entries(product.unit_of_sale).map(([unit, data]) => ({
          unit: Number(unit),
          price: String(data.price),
          stock: String(data.stock_quantity),
          imageUploads: data.images.map(img => ({ file: null as any, alt_text: img.alt_text, url: img.url })) as ProductImageUpload[],
        })),
      });
    } else {
      reset({ name: "", category: 0, description: "", unitOfSales: [] });
    }
  }, [isOpen, product, reset]);

  const onSubmit = async (data: ProductFormData) => {
    try {
      const unit_of_sale: UnitOfSaleMap = {};
      const filesByUnit: Record<number, File[]> = {};

      for (const uos of data.unitOfSales) {
        const unitKey = Number(uos.unit);
        const newFiles = uos.imageUploads.filter((p: ProductImageUpload) => p.file !== null).map((p: ProductImageUpload) => p.file).filter((f): f is File => f !== null);

        filesByUnit[unitKey] = newFiles;
        unit_of_sale[unitKey] = {
          price: Number(uos.price),
          stock_quantity: Number(uos.stock),
          images: uos.imageUploads.map((p, i) => ({
            url: p.url || "",
            alt_text: p.alt_text,
            order: i,
          })),
        };
      }

      const validation = unitOfSaleMapSchema.safeParse(unit_of_sale);
      if (!validation.success) {
        setSubmitError(validation.error.issues.map(e => e.message).join(", "));
        return;
      }

      setSubmitError("");
      if (isEdit) {
        editProduct(product!.id, { name: data.name, category: data.category as Category, description: data.description, unit_of_sale, filesByUnit });
      } else {
        createProduct({ name: data.name, category: data.category as Category, description: data.description, unit_of_sale, filesByUnit });
      }
      onClose();
      reset();
    } catch (err) {
      console.error("Failed to save product:", err);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-background border rounded-lg shadow-lg w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">{isEdit ? "Edit Product" : "Create New Product"}</h2>
          <button type="button" onClick={onClose} className="p-1 hover:bg-muted rounded">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <form onSubmit={rhfHandleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Product Name</label>
              <input
                {...register("name")}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary ${errors.name ? "border-red-500" : ""}`}
                placeholder="Enter product name"
              />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Category</label>
              <select
                {...register("category", { valueAsNumber: true })}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary ${errors.category ? "border-red-500" : ""}`}
              >
                <option value="">Select a category</option>
                {getCategoryKeys().map((cat) => (
                  <option key={cat} value={cat}>{getCategoryLabel(cat)}</option>
                ))}
              </select>
              {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                {...register("description")}
                rows={3}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary ${errors.description ? "border-red-500" : ""}`}
                placeholder="Enter product description"
              />
              {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-medium">Units of Sale</h3>
              {submitError && <p className="text-xs text-red-500">{submitError}</p>}
              {fields.map((field, index) => (
                <UnitOfSaleInput
                  key={field.id}
                  control={control}
                  index={index}
                  canRemove={true}
                  onRemove={() => remove(index)}
                />
              ))}
              {usedUnits.length < getUnitOfSaleKeys().length && (
                <div className="flex gap-2">
                  {getUnitOfSaleKeys().filter((u) => !usedUnits.includes(u)).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => append({ unit: u, price: "", stock: "", imageUploads: [] })}
                      className="text-xs px-3 py-1 border rounded hover:bg-muted capitalize flex items-center gap-1"
                    >
                      <Plus size={12} /> {getUnitOfSaleLabel(u)}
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
                disabled={isLoading || (!isEdit && !isValid)}
                className="px-4 py-2 bg-foreground text-background rounded-md hover:bg-foreground/90 disabled:opacity-50 flex items-center gap-2"
              >
                {isLoading
                  ? (isEdit ? "Saving..." : "Creating...")
                  : isEdit
                    ? "Save Changes"
                    : <><Plus size={16} /> Create Product</>
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>,
    document.body
  );
}
