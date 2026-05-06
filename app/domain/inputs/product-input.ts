export interface ProductImageInput {
  file: File;
  alt_text: string;
}

export interface UnitOfSaleInput {
  price: number;
  stock_quantity: number;
  images: ProductImageInput[];
}

export interface CreateProductInput {
  name: string;
  category: string;
  description: string;
  unit_of_sale: Record<string, UnitOfSaleInput>;
}
