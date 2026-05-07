import { ProductCard } from "../card/ProductCard";
import type { Product } from "~/domain/product";

interface ProductListProps {
  products: Product[];
  categories: number[];
  units: number[];
  sort: "name" | "price-stem" | "price-bunch" | "price-bouquet";
}

export function ProductList({ products, categories, units, sort }: ProductListProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} categories={categories} units={units} sort={sort} />
      ))}
    </div>
  );
}
