import type { Route } from "./+types/home";
import { productRepository } from "~/lib/repository.server";
import { ProductFilters } from "~/components/products/ProductFilters";
import { ProductList } from "~/components/products/ProductList";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Fifty Flowers - Products" },
    { name: "description", content: "Browse our flower catalog" },
  ];
}

export function loader() {
  const products = productRepository.getAll();
  return { products };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { products } = loaderData;

  return (
    <div className="flex gap-4">
      <div className="w-56 lg:w-1/5 shrink-0">
        <ProductFilters />
      </div>

      <div className="flex-1">
        <ProductList products={products} />
      </div>
    </div>
  );
}
