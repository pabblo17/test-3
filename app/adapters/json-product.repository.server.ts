import fs from "node:fs";
import path from "node:path";
import type { IProductRepository } from "~/ports/product.repository";
import type { IImageRepository } from "~/ports/image.repository";
import type { Product } from "~/domain/product";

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

  getAll(): Product[] {
    return this.read();
  }

  getById(id: string): Product | undefined {
    return this.read().find(p => p.id === id);
  }

  private async buildUnitOfSale(formData: FormData, productId: string, unit_of_sale_raw: any, originalProduct?: Product): Promise<any> {
    const unit_of_sale: any = {};
    for (const [unit, data] of Object.entries(unit_of_sale_raw)) {
      const unitData = data as any;
      const images = unitData.images as any[];
      
      // Get original images for this unit if updating
      const originalImages = originalProduct?.unit_of_sale?.[unit]?.images || [];
      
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

  private async processImageOrder(
    formData: FormData,
    productId: string,
    unit: string,
    images: any[]
  ): Promise<any[]> {
    // For create operations, all images are new
    return await this.syncUnitImages(formData, productId, unit, [], images);
  }

  private async syncUnitImages(
    formData: FormData,
    productId: string,
    unit: string,
    originalImages: any[],
    newImages: any[]
  ): Promise<any[]> {
    const originalUrls = originalImages.map(img => img.url);
    const newUrls = newImages.map(img => img.url).filter(url => url !== "");
    
    if (originalUrls.length === 0) {
      const altTexts = newImages.map(img => img.alt_text || "");
      return await this.saveUnitImages(formData, productId, unit, altTexts);
    }
    
    if (this.arraysAreEqual(originalUrls, newUrls)) {
      return originalImages;
    }
    
    const newImageAltTexts = newImages
      .filter(img => img.url === "")
      .map(img => img.alt_text || "");
    
    const savedNewImages = await this.saveUnitImages(formData, productId, unit, newImageAltTexts);
    
    const finalImages: any[] = [];
    let newImageIndex = 0;
    
    for (const newImage of newImages) {
      if (newImage.url !== "") {
        const existingImage = originalImages.find(img => img.url === newImage.url);
        if (existingImage) {
          finalImages.push(existingImage);
        }
      } else {
        if (newImageIndex < savedNewImages.length) {
          finalImages.push(savedNewImages[newImageIndex]);
          newImageIndex++;
        }
      }
    }
    
    const removedUrls = originalUrls.filter(url => !newUrls.includes(url));
    if (removedUrls.length > 0) {
      this.imageRepository.delete(removedUrls);
    }
    
    return finalImages;
  }

  private arraysAreEqual(arr1: string[], arr2: string[]): boolean {
    if (arr1.length !== arr2.length) return false;
    return arr1.every((url, index) => url === arr2[index]);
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

  private deleteRemovedImages(original: Product, unit_of_sale_raw: any): void {
    const originalUrls = this.extractOriginalUrls(original);
    const incomingUrls = this.extractIncomingUrls(unit_of_sale_raw);
    const removed = originalUrls.filter(url => !incomingUrls.includes(url));
    
    if (removed.length > 0) {
      this.imageRepository.delete(removed);
    }
  }

  private extractOriginalUrls(product: Product): string[] {
    return Object.values(product.unit_of_sale).flatMap(u => u.images.map(img => img.url));
  }

  private extractIncomingUrls(unit_of_sale_raw: any): string[] {
    return Object.values(unit_of_sale_raw).flatMap((u: any) => 
      (u.images as any[]).map((img: any) => img.url)
    );
  }

  async create(formData: FormData): Promise<void> {
    const products = this.read();
    const id = products.length === 0 ? "1" : (parseInt(products[products.length - 1].id) + 1).toString();
    const name = formData.get("name") as string;
    const category = formData.get("category") as string;
    const description = formData.get("description") as string;
    const unit_of_sale_raw = JSON.parse(formData.get("unit_of_sale") as string);
    const unit_of_sale = await this.buildUnitOfSale(formData, id, unit_of_sale_raw);
    products.push({ id, name, category, description, unit_of_sale });
    this.write(products);
  }

  delete(id: string): void {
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
    const category = formData.get("category") as string;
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
