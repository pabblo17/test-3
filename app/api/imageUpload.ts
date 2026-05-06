export async function uploadImages(
  files: File[],
  productName: string,
  category: string,
  unit: string
): Promise<string[]> {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));
  formData.append("productName", productName);
  formData.append("category", category);
  formData.append("unit", unit);

  const response = await fetch("/api/upload-images", { method: "POST", body: formData });
  const result = await response.json();
  return result.urls;
}
