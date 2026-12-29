import { getLeadCategoryById } from "@/services/productService";
import { getLeadCategoryPath } from "@/config/productRoutes";

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ message: "Method not allowed" });
  }

  const secret = request.headers["x-revalidation-secret"];
  if (!process.env.REVALIDATION_SECRET || secret !== process.env.REVALIDATION_SECRET) {
    return response.status(401).json({ message: "Invalid revalidation secret" });
  }

  const categoryId = Number(request.body?.categoryId);
  let categorySlug = request.body?.categorySlug;
  let parentShortName = request.body?.parentShortName;

  try {
    if (!categorySlug || !parentShortName) {
      if (!Number.isInteger(categoryId) || categoryId <= 0) {
        return response.status(400).json({
          message:
            "Valid categoryId or categorySlug and parentShortName are required",
        });
      }

      const { category, parent } = await getLeadCategoryById(categoryId);
      categorySlug = category?.shortName;
      parentShortName = parent?.shortName;
    }

    const categoryPath = getLeadCategoryPath(parentShortName, categorySlug);
    const parentPath = categoryPath
      ? categoryPath.slice(0, -`${categorySlug}/`.length)
      : null;

    if (!categoryPath || !parentPath) {
      return response.status(422).json({ message: "Unable to resolve category path" });
    }

    await response.revalidate(categoryPath);
    await response.revalidate(parentPath);

    return response.status(200).json({
      revalidated: true,
      categoryPath,
      parentPath,
    });
  } catch (error) {
    return response.status(500).json({
      revalidated: false,
      message: error?.message || "Unable to revalidate lead category",
    });
  }
}
