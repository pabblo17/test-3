import { z } from "zod";

export function buildProductSchema(requireImages = true) {
  const unitOfSaleSchema = z.object({
    unit: z.string(),
    price: z.string().min(1, "Price is required").refine((v) => !isNaN(Number(v)) && Number(v) >= 0.01, "Price must be at least 0.01"),
    stock: z.string().min(1, "Stock is required").refine((v) => !isNaN(Number(v)) && Number(v) >= 0, "Stock must be at least 0"),
    pendingImages: requireImages
      ? z.array(z.any()).min(1, "At least one image is required")
      : z.array(z.any()),
  });

  return z.object({
    name: z.string().min(3, "Name must be at least 3 characters").max(80, "Name must be at most 80 characters"),
    category: z.string().min(1, "Category is required"),
    description: z.string().min(10, "Description must be at least 10 characters").max(200, "Description must be at most 200 characters"),
    unitOfSales: z.array(unitOfSaleSchema).min(1, "At least one unit of sale is required"),
  });
}

export const productSchema = buildProductSchema(true);
export const editProductSchema = buildProductSchema(false);

export type ProductFormData = z.infer<typeof productSchema>;
