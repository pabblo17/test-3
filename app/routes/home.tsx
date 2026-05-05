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

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "delete") {
    productRepository.delete(formData.get("id") as string);
  }

  if (intent === "create") {
    const name = formData.get("name") as string;
    const category = formData.get("category") as string;
    const description = formData.get("description") as string;
    const unit_of_sale = JSON.parse(formData.get("unit_of_sale") as string);
    
    productRepository.create({
      name,
      category,
      description,
      unit_of_sale,
    });
  }

  return null;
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
