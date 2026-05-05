import type { Product } from "~/domain/product";

export interface IProductRepository {
  getAll(): Product[];
  create(product: Omit<Product, "id">): void;
  delete(id: string): void;
}
