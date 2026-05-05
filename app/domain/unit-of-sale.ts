import type { ProductImage } from "~/domain/product-image";

export type UnitOfSale = string;
export type UnitOfSaleMap = Record<UnitOfSale, {
  price: number;
  stock_quantity: number;
  images: ProductImage[];
}>;
