import type { Product } from "~/domain/product";

export interface IProductRepository {
  getAll(): Product[];
}
