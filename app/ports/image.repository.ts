export interface IImageRepository {
  save(files: File[], productName: string, category: string, unit: string): Promise<string[]>;
  delete(urls: string[]): void;
}
