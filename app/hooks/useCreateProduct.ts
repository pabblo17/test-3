import { useFetcher } from "react-router";
import type { Product } from "~/domain/product";

export function useCreateProduct() {
  const fetcher = useFetcher({ key: "create-product" });

  const createProduct = (product: Omit<Product, "id"> & { filesByUnit: Record<number, File[]> }) => {
    const formData = new FormData();
    formData.append("intent", "create");
    formData.append("name", product.name);
    formData.append("category", String(product.category));
    formData.append("description", product.description);
    formData.append("unit_of_sale", JSON.stringify(product.unit_of_sale));
    for (const [unit, files] of Object.entries(product.filesByUnit)) {
      files.forEach(file => formData.append(`files_${unit}`, file));
    }

    fetcher.submit(formData, { method: "post", encType: "multipart/form-data", action: "/products" });
  };

  return {
    createProduct,
    isLoading: fetcher.state !== "idle",
  };
}
