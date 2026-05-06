import fs from "node:fs";
import path from "node:path";
import type { Product } from "~/domain/product";
import type { IProductRepository } from "~/ports/product.repository";
import { FileImageRepository } from "~/adapters/file-image.repository.server";

const DEFAULT_DB_PATH = path.resolve("data/products.json");

export class JsonProductRepository implements IProductRepository {
  constructor(private readonly dbPath: string = DEFAULT_DB_PATH) {}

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

  async create(formData: FormData): Promise<void> {
    const products = this.read();
    const id = products.length === 0 ? "1" : (parseInt(products[products.length - 1].id) + 1).toString();
    const imageRepository = new FileImageRepository();

    const name = formData.get("name") as string;
    const category = formData.get("category") as string;
    const description = formData.get("description") as string;
    const unit_of_sale_raw = JSON.parse(formData.get("unit_of_sale") as string);

    const unit_of_sale: any = {};
    for (const [unit, data] of Object.entries(unit_of_sale_raw)) {
      const unitData = data as any;
      const files = formData.getAll(`files_${unit}`);
      const buffers = await Promise.all((files as Blob[]).map(async (f) => Buffer.from(await f.arrayBuffer())));
      const urls = await imageRepository.save(buffers, id, unit);
      unit_of_sale[unit] = {
        price: unitData.price,
        stock_quantity: unitData.stock_quantity,
        images: urls.map((url: string, i: number) => ({ url, alt_text: unitData.images[i]?.alt_text || "" })),
      };
    }

    products.push({ id, name, category, description, unit_of_sale });
    this.write(products);
  }

  delete(id: string): void {
    const products = this.read();
    const filtered = products.filter(p => p.id !== id);
    this.write(filtered);
  }
}
