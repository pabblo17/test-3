import type { Route } from "./+types/home";
import { redirect } from "react-router";
import { useState, useCallback } from "react";
import { productRepository } from "~/lib/repository.server";
import { ProductOptions } from "~/components/products/list/ProductOptions";
import { ProductList } from "~/components/products/list/ProductList";
import categoriesJson from "../../data/categories.json";
import unitsJson from "../../data/unit-of-sale.json";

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
    productRepository.delete(id);
  }

  if (intent === "create") {
    await productRepository.create(formData);
    return redirect("/");
  }

  if (intent === "edit") {
    await productRepository.update(formData);
    return redirect("/");
  }

  return null;
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { products, categories, units } = loaderData;
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const nameById = new Map(products.map(p => [p.id, p.name.toLowerCase()]));

  const filteredProducts = products.filter(p => {
    const matchesSearch = search.trim() === "" || nameById.get(p.id)?.includes(search.toLowerCase().trim());
    const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(p.category);
    return matchesSearch && matchesCategory;
  });

  const handleSearchChange = useCallback((value: string) => setSearch(value), []);
  const handleCategoryChange = useCallback((cats: string[]) => setSelectedCategories(cats), []);

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex gap-6">
        <div className="w-56 lg:w-1/5 shrink-0">
          <ProductOptions categories={categories} units={units} onSearchChange={handleSearchChange} onCategoryChange={handleCategoryChange} />
        </div>

        <div className="flex-1">
          <ProductList products={filteredProducts} categories={categories} units={units} />
        </div>
      </div>
    </div>
  );
}
