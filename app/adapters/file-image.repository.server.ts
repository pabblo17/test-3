import fs from "node:fs";
import path from "node:path";
import type { IImageRepository } from "~/ports/image.repository";

export class FileImageRepository implements IImageRepository {
  async save(
    files: File[],
    productName: string,
    category: string,
    unit: string
  ): Promise<string[]> {
    return Promise.all(
      files.map(async (file, index) => {
        const { fileName, url } = this.generateFileName(productName, category, unit, index);
        const uploadDir = path.join(process.cwd(), "public", "images", "products", category);

        fs.mkdirSync(uploadDir, { recursive: true });
        fs.writeFileSync(path.join(uploadDir, fileName), Buffer.from(await file.arrayBuffer()));

        return url;
      })
    );
  }

  delete(urls: string[]): void {
    for (const url of urls) {
      const filePath = path.join(process.cwd(), "public", url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  }

  private generateFileName(productName: string, category: string, unit: string, index: number): { fileName: string; url: string } {
    const sanitizedName = productName.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").slice(0, 10);
    const fileName = `${unit}-${category}-${sanitizedName}-${index + 1}.jpg`;
    const url = `/images/products/${category}/${fileName}`;
    return { fileName, url };
  }
}
