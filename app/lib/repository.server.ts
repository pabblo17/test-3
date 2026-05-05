import { JsonProductRepository } from "~/adapters/json-product.repository.server";
import type { IProductRepository } from "~/ports/product.repository";

export const productRepository: IProductRepository = new JsonProductRepository();
