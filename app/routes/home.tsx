import type { Route } from "./+types/home";
import { productRepository } from "~/lib/repository.server";
import { ProductOptions } from "~/components/products/ProductOptions";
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
    <div className="container mx-auto px-4 py-6">
      <div className="flex gap-6">
        <div className="w-56 lg:w-1/5 shrink-0">
          <ProductOptions />
        </div>

        <div className="flex-1">
          <ProductList products={products} />
        </div>
      </div>
    </div>
  );
}
