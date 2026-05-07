import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import type { Product, UnitOfSaleMap } from "../app/domain/product";
import type { ProductImage } from "../app/domain/product-image";
import { CATEGORY_VALUES, UNIT_OF_SALE_VALUES } from "../app/constants/constants";
import { FileImageRepository } from "../app/adapters/file-image.repository.server";

const USE_DATABASE = process.env.USE_DATABASE === "true";

type SeedProduct = {
  name: string;
  category: number;
  description: string;
  unit_of_sale: Record<number, {
    price: number;
    stock_quantity: number;
    images: ProductImage[];
  }>;
};

const SEED_DIR = path.resolve("data/seed");
const SEED_IMAGES_DIR = path.join(SEED_DIR, "products");
const read = (file: string) => fs.readFileSync(path.join(SEED_DIR, file), "utf-8");

const seedProducts = parse(read("products.yaml")) as SeedProduct[];

// Helper to get category name from numeric key for folder paths
function getCategoryName(key: number): string {
  return CATEGORY_VALUES[key as keyof typeof CATEGORY_VALUES];
}

const imageRepository = new FileImageRepository();

if (USE_DATABASE) {
  // Execute PostgreSQL seed
  console.log("USE_DATABASE is true, executing PostgreSQL seed...");
  await import("./pg_data");
} else {
  // Execute JSON seed
  console.log("USE_DATABASE is false, executing JSON seed...");
  
  const products: Product[] = await Promise.all(
    seedProducts.map(async (p, i) => {
      const productId = String(i + 1);
      const unit_of_sale: UnitOfSaleMap = {};
      const categoryName = getCategoryName(p.category);

      for (const [unit, data] of Object.entries(p.unit_of_sale)) {
        const unitKey = Number(unit);
        const localImagePaths = data.images.map((img: ProductImage) => {
          const filename = path.basename(img.url);
          return path.join(SEED_IMAGES_DIR, categoryName, filename);
        }).filter((localPath: string) => fs.existsSync(localPath));

        if (localImagePaths.length > 0) {
          const buffers = localImagePaths.map((localPath) => fs.readFileSync(localPath));
          const originalNames = localImagePaths.map((localPath) => path.basename(localPath));
          const urls = await imageRepository.save(buffers, productId, String(unitKey), originalNames);
          unit_of_sale[unitKey] = {
            price: data.price,
            stock_quantity: data.stock_quantity,
            images: urls.map((url: string, idx: number) => ({
              url,
              alt_text: data.images[idx]?.alt_text || "",
              order: idx,
            })),
          };
        } else {
          unit_of_sale[unitKey] = {
            price: data.price,
            stock_quantity: data.stock_quantity,
            images: data.images.map((img, idx) => ({ ...img, order: idx })),
          };
        }
      }

      return { id: productId, name: p.name, category: p.category, description: p.description, unit_of_sale };
    })
  );

  fs.writeFileSync(path.resolve("data/products.json"), JSON.stringify(products, null, 2), "utf-8");

  console.log(`Seeded ${products.length} products → data/products.json`);
}
