import { JsonProductRepository } from "~/adapters/json-product.repository.server";
import { FileImageRepository } from "~/adapters/file-image.repository.server";
import type { IProductRepository } from "~/ports/product.repository";

const imageRepository = new FileImageRepository();
export const productRepository: IProductRepository = new JsonProductRepository(imageRepository);
