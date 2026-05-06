import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import type { Product } from "../app/domain/product";
import type { UnitOfSaleMap } from "../app/domain/unit-of-sale";
import { FileImageRepository } from "../app/adapters/file-image.repository.server";

type SeedProduct = Omit<Product, "id">;

const SEED_DIR = path.resolve("data/seed");
const SEED_IMAGES_DIR = path.join(SEED_DIR, "products");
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

const imageRepository = new FileImageRepository();

const products: Product[] = await Promise.all(
  seedProducts.map(async (p, i) => {
    const productId = String(i + 1);
    const unit_of_sale: UnitOfSaleMap = {};

    for (const [unit, data] of Object.entries(p.unit_of_sale)) {
      const localImagePaths = data.images.map((img: any) => {
        const filename = path.basename(img.url);
        return path.join(SEED_IMAGES_DIR, p.category, filename);
      }).filter((localPath: string) => fs.existsSync(localPath));

      if (localImagePaths.length > 0) {
        const buffers = localImagePaths.map((localPath) => fs.readFileSync(localPath));
        const originalNames = localImagePaths.map((localPath) => path.basename(localPath));
        const urls = await imageRepository.save(buffers, productId, unit, originalNames);
        unit_of_sale[unit] = {
          price: data.price,
          stock_quantity: data.stock_quantity,
          images: urls.map((url: string, idx: number) => ({
            url,
            alt_text: data.images[idx]?.alt_text || "",
          })),
        };
      } else {
        unit_of_sale[unit] = {
          price: data.price,
          stock_quantity: data.stock_quantity,
          images: data.images,
        };
      }
    }

    return { id: productId, name: p.name, category: p.category, description: p.description, unit_of_sale };
  })
);

fs.writeFileSync(path.resolve("data/products.json"), JSON.stringify(products, null, 2), "utf-8");
fs.writeFileSync(path.resolve("data/categories.json"), JSON.stringify(categories, null, 2), "utf-8");
fs.writeFileSync(path.resolve("data/unit-of-sale.json"), JSON.stringify(unitOfSale, null, 2), "utf-8");

console.log(`Seeded ${products.length} products → data/products.json`);
console.log(`Written categories → data/categories.json`);
console.log(`Written unit-of-sale → data/unit-of-sale.json`);
