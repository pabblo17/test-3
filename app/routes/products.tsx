import type { Route } from "./+types/products";
import { productRepository } from "~/lib/repository.server";

export function loader() {
  const products = productRepository.getAll();
  return { products };
}

export default function ProductsPage({ loaderData }: Route.ComponentProps) {
  const { products } = loaderData;

  return (
    <div>
      <h1>Products ({products.length})</h1>
      <pre>{JSON.stringify(products, null, 2)}</pre>
    </div>
  );
}
