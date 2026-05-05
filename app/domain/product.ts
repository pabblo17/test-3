import type { Category } from "~/domain/category";
import type { UnitOfSale } from "~/domain/unit-of-sale";
import type { ProductImage } from "~/domain/product-image";

export interface Product {
  id: string;
  name: string;
  price: number;
  stock_quantity: number;
  unit_of_sale: UnitOfSale;
  description: string;
  category: Category;
  images: ProductImage[];
}
