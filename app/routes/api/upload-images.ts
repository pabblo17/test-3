import { FileImageRepository } from "~/adapters/file-image.repository.server";

const repository = new FileImageRepository();

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const files = formData.getAll("files") as File[];
  const productName = formData.get("productName") as string;
  const category = formData.get("category") as string;
  const unit = formData.get("unit") as string;

  const urls = await repository.save(files, productName, category, unit);

  return Response.json({ urls });
}
