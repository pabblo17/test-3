import type { Product } from "~/domain/product";

export interface IProductRepository {
  getAll(): Product[];
  create(formData: FormData): Promise<void>;
  update(formData: FormData): Promise<void>;
  delete(id: string): void;

}
