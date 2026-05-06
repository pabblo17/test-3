import type { Route } from "./+types/home";
import { redirect } from "react-router";
import { productRepository } from "~/lib/repository.server";
import { FileImageRepository } from "~/adapters/file-image.repository.server";
import { ProductOptions } from "~/components/products/list/ProductOptions";
import { ProductList } from "~/components/products/list/ProductList";
import categoriesJson from "../../data/categories.json";
import unitsJson from "../../data/unit-of-sale.json";

const imageRepository = new FileImageRepository();

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Fifty Flowers - Products" },
    { name: "description", content: "Browse our flower catalog" },
  ];
}

export function loader() {
  const products = productRepository.getAll();
  return { products, categories: categoriesJson, units: unitsJson };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "delete") {
    const id = formData.get("id") as string;
    // Delete image files before removing product from JSON
    const product = productRepository.getAll().find(p => p.id === id);
    if (product) {
      const urls = Object.values(product.unit_of_sale).flatMap(unit => unit.images.map(img => img.url));
      imageRepository.delete(urls);
    }
    productRepository.delete(id);
  }

  if (intent === "create") {
    await productRepository.create(formData);
    return redirect("/");
  }

  return null;
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { products, categories, units } = loaderData;

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex gap-6">
        <div className="w-56 lg:w-1/5 shrink-0">
          <ProductOptions categories={categories} units={units} />
        </div>

        <div className="flex-1">
          <ProductList products={products} />
        </div>
      </div>
    </div>
  );
}
