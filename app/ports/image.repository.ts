export interface IImageRepository {
  save(buffers: Buffer[], productId: string, unit: string): Promise<string[]>;
  delete(urls: string[]): void;
}
