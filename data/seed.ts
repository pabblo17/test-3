import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import type { Product } from "../app/domain/product";

type SeedProduct = Omit<Product, "id">;

const SEED_DIR = path.resolve("data/seed");
const read = (file: string) => fs.readFileSync(path.join(SEED_DIR, file), "utf-8");

const categories = parse(read("categories.yaml")) as string[];
const unitOfSale = parse(read("unit-of-sale.yaml")) as string[];
const seedProducts = parse(read("products.yaml")) as SeedProduct[];

for (const p of seedProducts) {
  if (!categories.includes(p.category)) {
    throw new Error(`Invalid category "${p.category}" for product "${p.name}". Valid: ${categories.join(", ")}`);
  }
  for (const unit of Object.keys(p.unit_of_sale)) {
    if (!unitOfSale.includes(unit)) {
      throw new Error(`Invalid unit_of_sale "${unit}" in "${p.name}". Valid: ${unitOfSale.join(", ")}`);
    }
  }
}

const products: Product[] = seedProducts.map((p, i) => ({ id: String(i + 1), ...p }));

fs.writeFileSync(path.resolve("data/products.json"), JSON.stringify(products, null, 2), "utf-8");
fs.writeFileSync(path.resolve("data/categories.json"), JSON.stringify(categories, null, 2), "utf-8");
fs.writeFileSync(path.resolve("data/unit-of-sale.json"), JSON.stringify(unitOfSale, null, 2), "utf-8");

console.log(`Seeded ${products.length} products → data/products.json`);
console.log(`Written categories → data/categories.json`);
console.log(`Written unit-of-sale → data/unit-of-sale.json`);
