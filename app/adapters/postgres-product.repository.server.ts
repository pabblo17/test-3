import type { IProductRepository } from "~/ports/product.repository";
import type { IImageRepository } from "~/ports/image.repository";
import type { Product } from "~/domain/product";
import type { UnitOfSaleMap } from "~/domain/product";
import type { ProductImage } from "~/domain/product-image";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "~/db/schema";
import { eq, and, inArray } from "drizzle-orm";
import type { ProductWithRelations } from "~/db/schema";

let db: ReturnType<typeof drizzle<typeof schema>> | null = null;

function getDb() {
  if (!db) {
    const connectionString = process.env.DATABASE_URL || "postgresql://postgres:password@localhost:5432/fifty_flowers";
    const client = postgres(connectionString);
    db = drizzle(client, { schema });
  }
  return db;
}

export class PostgresProductRepository implements IProductRepository {
  constructor(private imageRepository: IImageRepository) {}

  async getAll(): Promise<Product[]> {
    const allProducts = await getDb().query.products.findMany({
      with: {
        unitOfSales: {
          with: {
            images: {
              orderBy: schema.unitOfSaleImages.order,
            },
          },
        },
      },
    });
    return Promise.all(allProducts.map(p => this.buildProduct(p)));
  }

  async getById(id: string): Promise<Product | undefined> {
    const numericId = parseInt(id);
    if (isNaN(numericId)) return undefined;
    
    const product = await getDb().query.products.findFirst({
      where: eq(schema.products.id, numericId),
      with: {
        unitOfSales: {
          with: {
            images: {
              orderBy: schema.unitOfSaleImages.order,
            },
          },
        },
      },
    });
    
    if (!product) return undefined;
    
    return this.buildProduct(product);
  }

  async create(formData: FormData): Promise<void> {
    const name = formData.get("name") as string;
    const category = formData.get("category") as string;
    const description = formData.get("description") as string;
    const unit_of_sale_raw = JSON.parse(formData.get("unit_of_sale") as string);
    
    const [newProduct] = await getDb().insert(schema.products).values({
      name,
      description,
      category: parseInt(category),
    }).returning();
    
    const productId = newProduct.id.toString();
    await this.buildUnitOfSale(formData, productId, unit_of_sale_raw);
  }

  async update(formData: FormData): Promise<void> {
    const id = formData.get("id") as string;
    const name = formData.get("name") as string;
    const category = formData.get("category") as string;
    const description = formData.get("description") as string;
    const unit_of_sale_raw = JSON.parse(formData.get("unit_of_sale") as string);
    const numericId = parseInt(id);
    
    if (isNaN(numericId)) return;
    
    await getDb().update(schema.products)
      .set({ name, description, category: parseInt(category) })
      .where(eq(schema.products.id, numericId));
    
    await this.buildUnitOfSale(formData, id, unit_of_sale_raw);
  }

  async delete(id: string): Promise<void> {
    const numericId = parseInt(id);
    if (isNaN(numericId)) return;
    
    const product = await this.getById(id);
    if (product) {
      const urls = Object.values(product.unit_of_sale).flatMap(u => u.images.map(img => img.url));
      this.imageRepository.delete(urls);
    }
    
    await getDb().delete(schema.products).where(eq(schema.products.id, numericId));
  }

  private async buildProduct(productRow: ProductWithRelations): Promise<Product> {
    const unit_of_sale: UnitOfSaleMap = {};
    
    if (productRow.unitOfSales) {
      for (const uos of productRow.unitOfSales) {
        unit_of_sale[uos.unit] = {
          price: parseFloat(uos.price),
          stock_quantity: uos.stockQuantity,
          images: (uos.images || []).map((img): ProductImage => ({
            url: img.url,
            alt_text: img.altText,
            order: img.order,
          })),
        };
      }
    }
    
    return {
      id: productRow.id.toString(),
      name: productRow.name,
      description: productRow.description,
      category: productRow.category,
      unit_of_sale,
    };
  }

  private async buildUnitOfSale(formData: FormData, productId: string, unit_of_sale_raw: Record<number, { price: string; stock_quantity: number; images: ProductImage[] }>): Promise<void> {
    const numericProductId = parseInt(productId);
    
    const allExistingUnits = await getDb().select()
      .from(schema.unitOfSales)
      .where(eq(schema.unitOfSales.productId, numericProductId));
    
    const newUnitKeys = new Set(Object.keys(unit_of_sale_raw).map(Number));
    
    const toDeleteUnits = allExistingUnits.filter(u => !newUnitKeys.has(u.unit));
    if (toDeleteUnits.length > 0) {
      const toDeleteIds = toDeleteUnits.map(u => u.id);
      await getDb().delete(schema.unitOfSales)
        .where(inArray(schema.unitOfSales.id, toDeleteIds));
    }
    
    for (const [unit, data] of Object.entries(unit_of_sale_raw)) {
      const unitData = data as any;
      const images = unitData.images as any[];
      
      const existingUnit = await getDb().select()
        .from(schema.unitOfSales)
        .where(and(
          eq(schema.unitOfSales.productId, numericProductId),
          eq(schema.unitOfSales.unit, parseInt(unit))
        ))
        .limit(1);
      
      const processedImages = await this.syncUnitImages(formData, productId, unit, images);
      
      if (existingUnit.length > 0) {
        await getDb().update(schema.unitOfSales)
          .set({
            price: unitData.price,
            stockQuantity: unitData.stock_quantity,
          })
          .where(eq(schema.unitOfSales.id, existingUnit[0].id));
        
        await getDb().delete(schema.unitOfSaleImages)
          .where(eq(schema.unitOfSaleImages.unitOfSaleId, existingUnit[0].id));
        
        if (processedImages.length > 0) {
          await getDb().insert(schema.unitOfSaleImages).values(
            processedImages.map(img => ({
              unitOfSaleId: existingUnit[0].id,
              url: img.url,
              altText: img.alt_text,
              order: img.order,
            }))
          );
        }
      } else {
        const [newUnit] = await getDb().insert(schema.unitOfSales).values({
          productId: numericProductId,
          unit: parseInt(unit),
          price: unitData.price,
          stockQuantity: unitData.stock_quantity,
        }).returning();
        
        if (processedImages.length > 0) {
          await getDb().insert(schema.unitOfSaleImages).values(
            processedImages.map(img => ({
              unitOfSaleId: newUnit.id,
              url: img.url,
              altText: img.alt_text,
              order: img.order,
            }))
          );
        }
      }
    }
  }

  private async syncUnitImages(formData: FormData, productId: string, unit: string, newImages: ProductImage[]): Promise<ProductImage[]> {
    const newToUpload = newImages.filter(img => img.url === "" && img.alt_text !== "");
    
    if (newToUpload.length === 0) {
      return newImages;
    }
    
    const files = formData.getAll(`files_${unit}`) as Blob[];
    
    if (files.length === 0) return newImages;
    
    const buffers = await Promise.all(files.map(async (f) => Buffer.from(await f.arrayBuffer())));
    const base64Urls = buffers.map((buffer, idx) => {
      const base64 = buffer.toString("base64");
      const file = files[idx] as File;
      const mimeType = file.type || "image/jpeg";
      return `data:${mimeType};base64,${base64}`;
    });
    
    let urlIndex = 0;
    return newImages.map(img => {
      if (img.url === "" && img.alt_text !== "" && urlIndex < base64Urls.length) {
        return { ...img, url: base64Urls[urlIndex++] };
      }
      return img;
    });
  }
}
