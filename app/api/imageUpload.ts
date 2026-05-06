export async function uploadImages(
  files: File[],
  productId: string,
  unit: string
): Promise<string[]> {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));
  formData.append("productId", productId);
  formData.append("unit", unit);

  const response = await fetch("/api/upload-images", { method: "POST", body: formData });
  const result = await response.json();
  return result.urls;
}
