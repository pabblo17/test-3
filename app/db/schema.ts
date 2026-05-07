import { pgTable, text, numeric, integer, serial } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: integer("category").notNull(),
});

export const unitOfSales = pgTable("unit_of_sales", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  unit: integer("unit").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  stockQuantity: integer("stock_quantity").notNull(),
});

export const unitOfSaleImages = pgTable("unit_of_sale_images", {
  id: serial("id").primaryKey(),
  unitOfSaleId: integer("unit_of_sale_id").notNull().references(() => unitOfSales.id, { onDelete: "cascade" }),
  // url contains base64 encoded image data
  url: text("url").notNull(),
  altText: text("alt_text").notNull(),
  order: integer("order").notNull(),
});

export const productsRelations = relations(products, ({ many }) => ({
  unitOfSales: many(unitOfSales),
}));

export const unitOfSalesRelations = relations(unitOfSales, ({ one, many }) => ({
  product: one(products, {
    fields: [unitOfSales.productId],
    references: [products.id],
  }),
  images: many(unitOfSaleImages),
}));

export const unitOfSaleImagesRelations = relations(unitOfSaleImages, ({ one }) => ({
  unitOfSale: one(unitOfSales, {
    fields: [unitOfSaleImages.unitOfSaleId],
    references: [unitOfSales.id],
  }),
}));

// Inferred types from Drizzle schema
export type ProductRow = typeof products.$inferSelect;
export type UnitOfSaleRow = typeof unitOfSales.$inferSelect;
export type UnitOfSaleImageRow = typeof unitOfSaleImages.$inferSelect;

export type ProductWithRelations = ProductRow & {
  unitOfSales: (UnitOfSaleRow & {
    images: UnitOfSaleImageRow[];
  })[];
};
