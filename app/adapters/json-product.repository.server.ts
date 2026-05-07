import fs from "node:fs";
import path from "node:path";
import type { IProductRepository } from "~/ports/product.repository";
import type { IImageRepository } from "~/ports/image.repository";
import type { Product } from "~/domain/product";
import type { UnitOfSaleMap } from "~/domain/product";
import type { ProductImage } from "~/domain/product-image";

export class JsonProductRepository implements IProductRepository {
  constructor(private imageRepository: IImageRepository) {}

  private read(): Product[] {
    const filePath = path.join(process.cwd(), "data", "products.json");
    const fileContents = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(fileContents);
  }

  private write(products: Product[]): void {
    const filePath = path.join(process.cwd(), "data", "products.json");
    fs.writeFileSync(filePath, JSON.stringify(products, null, 2));
  }

  async getAll(): Promise<Product[]> {
    return this.read();
  }

  async getById(id: string): Promise<Product | undefined> {
    return this.read().find(p => p.id === id);
  }

  private async buildUnitOfSale(formData: FormData, productId: string, unit_of_sale_raw: Record<number, { price: string; stock_quantity: number; images: ProductImage[] }>, originalProduct?: Product): Promise<UnitOfSaleMap> {
    const unit_of_sale: UnitOfSaleMap = {};
    for (const [unit, data] of Object.entries(unit_of_sale_raw)) {
      const unitKey = Number(unit);
      const unitData = data as { price: string; stock_quantity: number; images: ProductImage[] };
      const images = unitData.images;
      
      // Get original images for this unit if updating
      const originalImages = originalProduct?.unit_of_sale?.[unitKey]?.images || [];
      
      // Use sync strategy
      const processedImages = await this.syncUnitImages(formData, productId, unit, originalImages, images);
      
      unit_of_sale[unit] = {
        price: unitData.price,
        stock_quantity: unitData.stock_quantity,
        images: processedImages,
      };
    }
    return unit_of_sale;
  }

  private async syncUnitImages(
    formData: FormData,
    productId: string,
    unit: string,
    originalImages: ProductImage[],
    newImages: ProductImage[]
  ): Promise<ProductImage[]> {
    // Filter valid images (have both URL and alt_text)
    const originalValid = originalImages.filter(img => img.url !== "" && img.alt_text !== "");
    const newToUpload = newImages.filter(img => img.url === "" && img.alt_text !== "");
    
    if (originalValid.length === 0) {
      // All new images, save them all
      const altTexts = newImages.map(img => img.alt_text || "");
      const uploadedImages = await this.saveUnitImages(formData, productId, unit, altTexts);
      return uploadedImages.map((img, i) => ({ ...img, order: newImages[i].order || i }));
    }
    
    // Create a map of original images by URL for quick lookup
    const originalMap = new Map(originalValid.map(img => [img.url, img]));
    
    // Upload new images
    const uploadedImages = await this.saveUnitImages(formData, productId, unit, newToUpload.map(img => img.alt_text || ""));
    
    // Build final array maintaining newImages order using the order field
    const finalImages: ProductImage[] = [];
    let uploadIndex = 0;
    const keptUrls = new Set<string>();
    
    for (const newImage of newImages) {
      if (newImage.url !== "" && newImage.alt_text !== "") {
        // Existing image - keep it from original
        const existing = originalMap.get(newImage.url);
        if (existing) {
          finalImages.push({ ...existing, order: newImage.order });
          keptUrls.add(newImage.url);
        }
      } else if (newImage.url === "" && newImage.alt_text !== "") {
        // New image - use uploaded
        if (uploadIndex < uploadedImages.length) {
          finalImages.push({ ...uploadedImages[uploadIndex], order: newImage.order });
          uploadIndex++;
        }
      }
    }
    
    // Delete images that are in original but not in new
    const toDelete = originalValid.filter(img => !keptUrls.has(img.url));
    if (toDelete.length > 0) {
      this.imageRepository.delete(toDelete.map(img => img.url));
    }
    
    // Sort by order field
    finalImages.sort((a, b) => a.order - b.order);
    
    return finalImages;
  }

  private async saveUnitImages(
    formData: FormData,
    productId: string,
    unit: string,
    altTexts: string[]
  ): Promise<{ url: string; alt_text: string }[]> {
    const files = formData.getAll(`files_${unit}`) as Blob[];
    if (files.length === 0) return [];
    
    const buffers = await this.toBuffers(files);
    const originalNames = (files as File[]).map(f => f.name);
    const urls = await this.imageRepository.save(buffers, productId, unit, originalNames);
    
    return urls.map((url, i) => ({ url, alt_text: altTexts[i] || "" }));
  }

  private async toBuffers(files: Blob[]): Promise<Buffer[]> {
    return Promise.all(files.map(async (f) => Buffer.from(await f.arrayBuffer())));
  }

  async create(formData: FormData): Promise<void> {
    const products = this.read();
    const id = products.length === 0 ? "1" : (parseInt(products[products.length - 1].id) + 1).toString();
    const name = formData.get("name") as string;
    const category = parseInt(formData.get("category") as string);
    const description = formData.get("description") as string;
    const unit_of_sale_raw = JSON.parse(formData.get("unit_of_sale") as string);
    const unit_of_sale = await this.buildUnitOfSale(formData, id, unit_of_sale_raw);
    products.push({ id, name, category, description, unit_of_sale });
    this.write(products);
  }

  async delete(id: string): Promise<void> {
    const products = this.read();
    const product = products.find(p => p.id === id);
    if (product) {
      const urls = Object.values(product.unit_of_sale).flatMap(u => u.images.map(img => img.url));
      this.imageRepository.delete(urls);
    }
    this.write(products.filter(p => p.id !== id));
  }

  async update(formData: FormData): Promise<void> {
    const id = formData.get("id") as string;
    const name = formData.get("name") as string;
    const category = parseInt(formData.get("category") as string);
    const description = formData.get("description") as string;
    const unit_of_sale_raw = JSON.parse(formData.get("unit_of_sale") as string);
    const products = this.read();
    const existing = products.find(p => p.id === id);
    const unit_of_sale = await this.buildUnitOfSale(formData, id, unit_of_sale_raw, existing);
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = { id, name, category, description, unit_of_sale };
      this.write(products);
    }
  }
}
