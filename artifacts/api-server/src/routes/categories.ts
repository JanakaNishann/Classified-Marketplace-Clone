import { Router, type IRouter } from "express";
import { eq, count, isNull } from "drizzle-orm";
import { db, categoriesTable, listingsTable } from "@workspace/db";
import { GetCategoryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/categories", async (_req, res): Promise<void> => {
  const categories = await db
    .select()
    .from(categoriesTable)
    .where(isNull(categoriesTable.parentId))
    .orderBy(categoriesTable.sortOrder);

  const listingCounts = await db
    .select({ categoryId: listingsTable.categoryId, count: count() })
    .from(listingsTable)
    .where(eq(listingsTable.status, "active"))
    .groupBy(listingsTable.categoryId);

  const countMap = new Map(listingCounts.map((r) => [r.categoryId, Number(r.count)]));

  res.json(
    categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      icon: c.icon,
      imageUrl: c.imageUrl,
      listingCount: countMap.get(c.id) ?? 0,
      parentId: c.parentId,
    }))
  );
});

router.get("/categories/:id", async (req, res): Promise<void> => {
  const params = GetCategoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [category] = await db
    .select()
    .from(categoriesTable)
    .where(eq(categoriesTable.id, params.data.id));

  if (!category) {
    res.status(404).json({ error: "Category not found" });
    return;
  }

  const subcategories = await db
    .select()
    .from(categoriesTable)
    .where(eq(categoriesTable.parentId, params.data.id))
    .orderBy(categoriesTable.sortOrder);

  const listingCounts = await db
    .select({ categoryId: listingsTable.categoryId, count: count() })
    .from(listingsTable)
    .where(eq(listingsTable.status, "active"))
    .groupBy(listingsTable.categoryId);

  const countMap = new Map(listingCounts.map((r) => [r.categoryId, Number(r.count)]));

  res.json({
    id: category.id,
    name: category.name,
    slug: category.slug,
    icon: category.icon,
    subcategories: subcategories.map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      icon: s.icon,
      imageUrl: s.imageUrl,
      listingCount: countMap.get(s.id) ?? 0,
      parentId: s.parentId,
    })),
  });
});

export default router;
