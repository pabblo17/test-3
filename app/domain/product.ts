import type { Category } from "~/domain/category";
import type { UnitOfSaleMap } from "~/domain/unit-of-sale";

export interface Product {
  id: string;
  name: string;
  description: string;
  category: Category;
  unit_of_sale: UnitOfSaleMap;
}
