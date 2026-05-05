import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Product } from "../app/domain/product";

type SeedProduct = Omit<Product, "id">;

const seedProducts: SeedProduct[] = [
  {
    name: "Red Rose Classic",
    price: 3.5,
    stock_quantity: 200,
    unit_of_sale: "stem",
    description: "Classic red roses, perfect for romantic arrangements and special occasions.",
    category: "roses",
    images: [
      {
        url: "https://images.unsplash.com/photo-1548460700-b4ee90030571?w=800",
        alt_text: "Single red rose with dewdrops",
      },
    ],
  },
  {
    name: "Tulip Spring Mix",
    price: 18.0,
    stock_quantity: 80,
    unit_of_sale: "bunch",
    description: "Colorful mixed tulips sourced fresh from Dutch growers every week.",
    category: "tulips",
    images: [
      {
        url: "https://images.unsplash.com/photo-1520763185298-1b434c919102?w=800",
        alt_text: "Mixed color tulip bunch on white background",
      },
    ],
  },
  {
    name: "Sunflower Bouquet",
    price: 45.0,
    stock_quantity: 30,
    unit_of_sale: "bouquet",
    description: "Bright sunflower bouquets that bring warmth and joy to any space.",
    category: "sunflowers",
    images: [
      {
        url: "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=800",
        alt_text: "Large sunflower bouquet wrapped in kraft paper",
      },
    ],
  },
  {
    name: "Blue Hydrangea Stem",
    price: 5.75,
    stock_quantity: 120,
    unit_of_sale: "stem",
    description: "Premium blue hydrangeas with full blooms, ideal for centerpieces and event decor.",
    category: "hydrangeas",
    images: [
      {
        url: "https://images.unsplash.com/photo-1444021465936-c6ca81d39b84?w=800",
        alt_text: "Blue hydrangea stem close up",
      },
    ],
  },
  {
    name: "Garden Fresh Mixed",
    price: 32.0,
    stock_quantity: 50,
    unit_of_sale: "bouquet",
    description: "Seasonal mixed bouquet with roses, tulips, and greenery for a natural garden look.",
    category: "mixed",
    images: [
      {
        url: "https://images.unsplash.com/photo-1487530811015-780a2f00c8e0?w=800",
        alt_text: "Mixed garden bouquet with roses and greenery",
      },
    ],
  },
];

const products: Product[] = seedProducts.map((p) => ({ id: randomUUID(), ...p }));
const outputPath = path.resolve("data/products.json");

fs.writeFileSync(outputPath, JSON.stringify(products, null, 2), "utf-8");
console.log(`Seeded ${products.length} products → ${outputPath}`);
