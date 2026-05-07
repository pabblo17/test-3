import { z } from "zod";
import { getCategoryKeys, getUnitOfSaleKeys } from "~/constants/constants";

const imageUploadSchema = z.object({
  file: z.any().nullable(),
  alt_text: z.string(),
  url: z.string().optional(),
});

const categoryKeys = getCategoryKeys();
const unitOfSaleKeys = getUnitOfSaleKeys();

export function buildProductSchema(requireImages = true) {
  const unitOfSaleSchema = z.object({
    unit: z.number().int().refine((v) => unitOfSaleKeys.includes(v as any), "Invalid unit of sale"),
    price: z.string().min(1, "Price is required").refine((v) => !isNaN(Number(v)) && Number(v) >= 0.01, "Price must be at least 0.01"),
    stock: z.string().min(1, "Stock is required").refine((v) => !isNaN(Number(v)) && Number(v) >= 0, "Stock must be at least 0"),
    imageUploads: requireImages
      ? z.array(imageUploadSchema).min(1, "At least one image is required")
      : z.array(imageUploadSchema),
  });

  return z.object({
    name: z.string().min(3, "Name must be at least 3 characters").max(80, "Name must be at most 80 characters"),
    category: z.number().int().refine((v) => categoryKeys.includes(v as any), "Invalid category"),
    description: z.string().min(10, "Description must be at least 10 characters").max(200, "Description must be at most 200 characters"),
    unitOfSales: z.array(unitOfSaleSchema).min(1, "At least one unit of sale is required"),
  });
}

export const productSchema = buildProductSchema(true);
export const editProductSchema = buildProductSchema(false);

export type ProductFormData = z.infer<typeof productSchema>;

export const unitOfSaleMapSchema = z.record(
  z.string(),
  z.object({
    price: z.number().min(0.01, "Price must be at least 0.01"),
    stock_quantity: z.number().min(0, "Stock must be at least 0"),
    images: z.array(z.object({
      url: z.string(),
      alt_text: z.string().min(1, "Alt text is required"),
      order: z.number().int().min(0, "Order must be a non-negative integer"),
    })).min(1, "At least one image is required"),
  })
);
