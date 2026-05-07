import { JsonProductRepository } from "~/adapters/json-product.repository.server";
import { PostgresProductRepository } from "~/adapters/postgres-product.repository.server";
import { FileImageRepository } from "~/adapters/file-image.repository.server";
import type { IProductRepository } from "~/ports/product.repository";

const USE_DATABASE = process.env.USE_DATABASE === "true";
const imageRepository = new FileImageRepository();

export const productRepository: IProductRepository = USE_DATABASE
  ? new PostgresProductRepository(imageRepository)
  : new JsonProductRepository(imageRepository);
