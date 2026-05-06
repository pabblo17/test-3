import fs from "node:fs";
import path from "node:path";
import type { IImageRepository } from "~/ports/image.repository";

export class FileImageRepository implements IImageRepository {
  async save(
    buffers: Buffer[],
    productId: string,
    unit: string,
    originalNames: string[]
  ): Promise<string[]> {
    return Promise.all(
      buffers.map((buffer, index) => {
        return this.saveBuffer(buffer, productId, unit, originalNames[index]);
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
    unit: string,
    originalName: string
  ): string {
    const fileName = originalName;
    const url = `/images/products/${productId}/${unit}/${fileName}`;
    const uploadDir = path.join(process.cwd(), "public", "images", "products", productId, unit);

    fs.mkdirSync(uploadDir, { recursive: true });
    fs.writeFileSync(path.join(uploadDir, fileName), buffer);

    return url;
  }
}
