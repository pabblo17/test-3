import { useFetcher } from "react-router";

export function useDeleteProduct() {
  const fetcher = useFetcher({ key: "delete-product" });
  
  const deleteProduct = (id: string) => {
    const formData = new FormData();
    formData.append("intent", "delete");
    formData.append("id", id);
    fetcher.submit(formData, { method: "post" });
  };

  return {
    deleteProduct,
    isLoading: fetcher.state !== "idle",
  };
}
