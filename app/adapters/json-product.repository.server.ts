import fs from "node:fs";
import path from "node:path";
import type { Product } from "~/domain/product";
import type { IProductRepository } from "~/ports/product.repository";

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

  create(product: Omit<Product, "id">): void {
    const products = this.read();
    const lastId = products.length === 0 ? 0 : parseInt(products[products.length - 1].id);
    const newProduct = {
      ...product,
      id: (lastId + 1).toString(),
    };
    products.push(newProduct);
    this.write(products);
  }

  delete(id: string): void {
    const products = this.read();
    const filtered = products.filter(p => p.id !== id);
    this.write(filtered);
  }
}
