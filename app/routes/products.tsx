import { redirect } from "react-router";
import { productRepository } from "~/lib/repository.server";
import categoriesJson from "../../data/categories.json";
import unitsJson from "../../data/unit-of-sale.json";
import { useState } from "react";
import { ProductList } from "~/components/products/list/ProductList";
import { ProductOptions } from "~/components/products/list/ProductOptions";
import type { Product } from "~/domain/product";

export function meta() {
  return [
    { title: "Fifty Flowers - Products" },
    { name: "description", content: "Browse our flower catalog" },
  ];
}

export function loader() {
  const products = productRepository.getAll();
  return { products, categories: categoriesJson, units: unitsJson };
}

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "delete") {
    const id = formData.get("id") as string;
    productRepository.delete(id);
    return redirect("/products");
  }

  if (intent === "create") {
    await productRepository.create(formData);
    return redirect("/products");
  }

  if (intent === "edit") {
    await productRepository.update(formData);
    return redirect("/products");
  }

  return null;
}

export default function Products({ loaderData }: { loaderData: { products: Product[], categories: string[], units: string[] } }) {
  const { products, categories, units } = loaderData;
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const nameById = new Map(products.map(p => [p.id, p.name.toLowerCase()]));

  const filteredProducts = products.filter((p: Product) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                         p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(p.category);
    return matchesSearch && matchesCategory;
  });

  const handleSearchChange = (newSearch: string) => setSearch(newSearch);
  const handleCategoryChange = (cats: string[]) => setSelectedCategories(cats);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex gap-6">
        <div className="w-56 lg:w-1/5 shrink-0">
          <ProductOptions 
            categories={categories} 
            units={units} 
            onSearchChange={handleSearchChange} 
            onCategoryChange={handleCategoryChange} 
          />
        </div>

        <div className="flex-1">
          <ProductList 
            products={filteredProducts} 
            categories={categories} 
            units={units} 
          />
        </div>
      </div>
    </div>
  );
}
