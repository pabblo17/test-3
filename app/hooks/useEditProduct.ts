import { useFetcher } from "react-router";
import type { Product } from "~/domain/product";

export function useEditProduct() {
  const fetcher = useFetcher({ key: "edit-product" });
  
  const editProduct = (id: string, product: Omit<Product, "id"> & { filesByUnit?: Record<number, File[]> }) => {
    const formData = new FormData();
    formData.append("intent", "edit");
    formData.append("id", id);
    formData.append("name", product.name);
    formData.append("category", String(product.category));
    formData.append("description", product.description);
    formData.append("unit_of_sale", JSON.stringify(product.unit_of_sale));
    if (product.filesByUnit) {
      for (const [unit, files] of Object.entries(product.filesByUnit)) {
        files.forEach(file => formData.append(`files_${unit}`, file));
      }
    }
    fetcher.submit(formData, { method: "post", encType: "multipart/form-data", action: "/products" });
  };

  return {
    editProduct,
    isLoading: fetcher.state !== "idle",
  };
}
