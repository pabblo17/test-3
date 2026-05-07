import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../app/db/schema";
import { CATEGORY_VALUES } from "../app/constants/constants";
import { FileImageRepository } from "../app/adapters/file-image.repository.server";
import type { ProductImage } from "../app/domain/product-image";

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

// Database connection
const connectionString = process.env.DATABASE_URL || "postgresql://postgres:password@localhost:5433/fifty_flowers";
const client = postgres(connectionString);
const db = drizzle(client, { schema });

const imageRepository = new FileImageRepository();

async function seedPostgres() {
  console.log("Seeding PostgreSQL database...");

  for (const p of seedProducts) {
    // Insert product
    const [newProduct] = await db.insert(schema.products).values({
      name: p.name,
      description: p.description,
      category: p.category,
    }).returning();

    const productId = newProduct.id;
    const categoryName = getCategoryName(p.category);

    for (const [unit, data] of Object.entries(p.unit_of_sale)) {
      const unitKey = Number(unit);
      const localImagePaths = data.images.map((img: ProductImage) => {
        const filename = path.basename(img.url);
        return path.join(SEED_IMAGES_DIR, categoryName, filename);
      }).filter((localPath: string) => fs.existsSync(localPath));

      let imagesData: ProductImage[] = [];

      if (localImagePaths.length > 0) {
        imagesData = localImagePaths.map((localPath, idx) => {
          const buffer = fs.readFileSync(localPath);
          const base64 = buffer.toString("base64");
          const mimeType = localPath.endsWith(".jpg") || localPath.endsWith(".jpeg") ? "image/jpeg" : "image/png";
          const dataUrl = `data:${mimeType};base64,${base64}`;
          return {
            url: dataUrl,
            alt_text: data.images[idx]?.alt_text || "",
            order: idx,
          };
        });
      } else {
        imagesData = data.images.map((img, idx) => ({ ...img, order: idx }));
      }

      // Insert unit_of_sale
      const [newUnit] = await db.insert(schema.unitOfSales).values({
        productId,
        unit: unitKey,
        price: String(data.price),
        stockQuantity: data.stock_quantity,
      }).returning();

      // Insert images
      if (imagesData.length > 0) {
        await db.insert(schema.unitOfSaleImages).values(
          imagesData.map(img => ({
            unitOfSaleId: newUnit.id,
            url: img.url,
            altText: img.alt_text,
            order: img.order,
          }))
        );
      }
    }

    console.log(`Created product: ${p.name}`);
  }

  await client.end();
  console.log(`Seeded ${seedProducts.length} products into PostgreSQL`);
}

seedPostgres().catch(console.error);
