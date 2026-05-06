export interface IImageRepository {
  save(buffers: Buffer[], productName: string, category: string, unit: string): Promise<string[]>;
  delete(urls: string[]): void;
}
