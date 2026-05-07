import type { Product } from "~/domain/product";

export interface IProductRepository {
  getAll(): Promise<Product[]>;
  getById(id: string): Promise<Product | undefined>;
  create(formData: FormData): Promise<void>;
  update(formData: FormData): Promise<void>;
  delete(id: string): Promise<void>;
}
