import { z } from "zod";
import type { PendingImage } from "~/components/products/forms/ImageUpload";

export const unitOfSaleSchema = z.object({
  unit: z.string(),
  price: z.string().min(1, "Price is required").refine((v) => !isNaN(Number(v)) && Number(v) >= 0.01, "Price must be at least 0.01"),
  stock: z.string().min(1, "Stock is required").refine((v) => !isNaN(Number(v)) && Number(v) >= 0, "Stock must be at least 0"),
  pendingImages: z.array(z.any()).min(1, "At least one image is required"),
});

export const productSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(80, "Name must be at most 80 characters"),
  category: z.enum(["roses", "tulips", "sunflowers", "hydrangeas", "mixed"]).or(z.literal("")),
  description: z.string().min(10, "Description must be at least 10 characters").max(200, "Description must be at most 200 characters"),
  unitOfSales: z.array(unitOfSaleSchema).min(1, "At least one unit of sale is required"),
});

export type ProductFormData = z.infer<typeof productSchema>;
