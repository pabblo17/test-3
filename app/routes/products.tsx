import { redirect } from "react-router";
import { productRepository } from "~/lib/repository.server";
import { getCategoryKeys, getUnitOfSaleKeys, getCategoryLabel, getUnitOfSaleLabel } from "~/constants/constants";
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

export async function loader() {
  const products = await productRepository.getAll();
  return { products, categories: getCategoryKeys(), units: getUnitOfSaleKeys() };
}

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "delete") {
    const id = formData.get("id") as string;
    await productRepository.delete(id);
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

export default function Products({ loaderData }: { loaderData: { products: Product[], categories: number[], units: number[] } }) {
  const { products, categories, units } = loaderData;
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [sort, setSort] = useState<"name" | "price-stem" | "price-bunch" | "price-bouquet">("name");

  const nameById = new Map(products.map(p => [p.id, p.name.toLowerCase()]));

  const filteredProducts = products.filter((p: Product) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                         p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(p.category);
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    if (sort === "name") {
      return a.name.localeCompare(b.name);
    } else if (sort === "price-stem") {
      const priceA = a.unit_of_sale[1]?.price || 0;
      const priceB = b.unit_of_sale[1]?.price || 0;
      return priceA - priceB;
    } else if (sort === "price-bunch") {
      const priceA = a.unit_of_sale[2]?.price || 0;
      const priceB = b.unit_of_sale[2]?.price || 0;
      return priceA - priceB;
    } else if (sort === "price-bouquet") {
      const priceA = a.unit_of_sale[3]?.price || 0;
      const priceB = b.unit_of_sale[3]?.price || 0;
      return priceA - priceB;
    }
    return 0;
  });

  const handleSearchChange = (newSearch: string) => setSearch(newSearch);
  const handleCategoryChange = (cats: number[]) => setSelectedCategories(cats);
  const handleSortChange = (newSort: "name" | "price-stem" | "price-bunch" | "price-bouquet") => setSort(newSort);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex gap-6">
        <div className="w-56 lg:w-1/5 shrink-0">
          <ProductOptions 
            categories={categories} 
            units={units} 
            onSearchChange={handleSearchChange} 
            onCategoryChange={handleCategoryChange} 
            onSortChange={handleSortChange}
          />
        </div>

        <div className="flex-1">
          <ProductList 
            products={filteredProducts} 
            categories={categories} 
            units={units} 
            sort={sort}
          />
        </div>
      </div>
    </div>
  );
}
