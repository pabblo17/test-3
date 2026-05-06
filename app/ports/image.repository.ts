export interface IImageRepository {
  save(buffers: Buffer[], productId: string, unit: string, originalNames: string[]): Promise<string[]>;
  delete(urls: string[]): void;
}
