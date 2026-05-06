import fs from "node:fs";
import path from "node:path";
import type { IImageRepository } from "~/ports/image.repository";

export class FileImageRepository implements IImageRepository {
  async save(
    buffers: Buffer[],
    productId: string,
    unit: string
  ): Promise<string[]> {
    return Promise.all(
      buffers.map((buffer) => {
        return this.saveBuffer(buffer, productId, unit);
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

  private saveBuffer(
    buffer: Buffer,
    productId: string,
    unit: string
  ): string {
    const { fileName, url } = this.generateFileName(productId, unit);
    const uploadDir = path.join(process.cwd(), "public", "images", "products", productId);

    fs.mkdirSync(uploadDir, { recursive: true });
    fs.writeFileSync(path.join(uploadDir, fileName), buffer);

    return url;
  }

  private generateFileName(productId: string, unit: string): { fileName: string; url: string } {
    const timestamp = Date.now();
    const fileName = `${unit}-${timestamp}.jpg`;
    const url = `/images/products/${productId}/${fileName}`;
    return { fileName, url };
  }
}
