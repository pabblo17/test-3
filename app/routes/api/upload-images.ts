import { FileImageRepository } from "~/adapters/file-image.repository.server";

const repository = new FileImageRepository();

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const files = formData.getAll("files") as File[];
  const productId = formData.get("productId") as string;
  const unit = formData.get("unit") as string;

  const buffers = await Promise.all(
    files.map(async (file) => Buffer.from(await file.arrayBuffer()))
  );
  const originalNames = files.map(f => f.name);

  const urls = await repository.save(buffers, productId, unit, originalNames);

  return Response.json({ urls });
}
