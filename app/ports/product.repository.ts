import type { Product } from "~/domain/product";

export interface IProductRepository {
  getAll(): Product[];
  delete(id: string): void;
}
