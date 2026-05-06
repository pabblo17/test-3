import { ProductCard } from "../card/ProductCard";
import type { Product } from "~/domain/product";

interface ProductListProps {
  products: Product[];
  categories: string[];
  units: string[];
}

export function ProductList({ products, categories, units }: ProductListProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} categories={categories} units={units} />
      ))}
    </div>
  );
}
