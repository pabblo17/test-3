import type { Category } from "~/constants/constants";
import type { ProductImage } from "~/domain/product-image";

export type UnitOfSaleMap = Record<number, {
  price: number;
  stock_quantity: number;
  images: ProductImage[];
}>;

export interface Product {
  id: string;
  name: string;
  description: string;
  category: number;
  unit_of_sale: UnitOfSaleMap;
}
