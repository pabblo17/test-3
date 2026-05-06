import fs from "node:fs";
import path from "node:path";
import type { Product } from "~/domain/product";
import type { IProductRepository } from "~/ports/product.repository";
import { FileImageRepository } from "~/adapters/file-image.repository.server";

const DEFAULT_DB_PATH = path.resolve("data/products.json");

export class JsonProductRepository implements IProductRepository {
  private imageRepository: FileImageRepository;

  constructor(private readonly dbPath: string = DEFAULT_DB_PATH) {
    this.imageRepository = new FileImageRepository();
  }

  private read(): Product[] {
    const raw = fs.readFileSync(this.dbPath, "utf-8");
    return JSON.parse(raw) as Product[];
  }

  getAll(): Product[] {
    return this.read();
  }

  private write(products: Product[]): void {
    fs.writeFileSync(this.dbPath, JSON.stringify(products, null, 2));
  }

  private async toBuffers(files: Blob[]): Promise<Buffer[]> {
    return Promise.all(files.map(async (f) => Buffer.from(await f.arrayBuffer())));
  }

  private async saveUnitImages(formData: FormData, productId: string, unit: string, altTexts: string[]): Promise<{ url: string; alt_text: string }[]> {
    const files = formData.getAll(`files_${unit}`) as Blob[];
    if (files.length === 0) return [];
    const buffers = await this.toBuffers(files);
    const originalNames = (files as File[]).map(f => f.name);
    const urls = await this.imageRepository.save(buffers, productId, unit, originalNames);
    return urls.map((url, i) => ({ url, alt_text: altTexts[i] || "" }));
  }

  private deleteRemovedImages(original: Product, unit_of_sale_raw: any): void {
    const originalUrls = Object.values(original.unit_of_sale).flatMap(u => u.images.map(img => img.url));
    const incomingUrls = Object.values(unit_of_sale_raw).flatMap((u: any) => (u.images as any[]).map((img: any) => img.url));
    const removed = originalUrls.filter(url => !incomingUrls.includes(url));
    if (removed.length > 0) this.imageRepository.delete(removed);
  }

  private async buildUnitOfSale(formData: FormData, productId: string, unit_of_sale_raw: any): Promise<any> {
    const unit_of_sale: any = {};
    for (const [unit, data] of Object.entries(unit_of_sale_raw)) {
      const unitData = data as any;
      const existingImages = (unitData.images as any[]).filter((img: any) => img.url !== "");
      const pendingAltTexts = (unitData.images as any[]).filter((img: any) => img.url === "").map((img: any) => img.alt_text || "");
      const newImages = await this.saveUnitImages(formData, productId, unit, pendingAltTexts);
      unit_of_sale[unit] = {
        price: unitData.price,
        stock_quantity: unitData.stock_quantity,
        images: [...existingImages, ...newImages],
      };
    }
    return unit_of_sale;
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
    if (existing) this.deleteRemovedImages(existing, unit_of_sale_raw);
    const unit_of_sale = await this.buildUnitOfSale(formData, id, unit_of_sale_raw);
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = { id, name, category, description, unit_of_sale };
      this.write(products);
    }
  }
}
