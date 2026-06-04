import { Router, type IRouter } from "express";
import { eq, count, sum, gte, isNull } from "drizzle-orm";
import { db, usersTable, listingsTable, categoriesTable, messagesTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/stats/home", async (_req, res): Promise<void> => {
  const [listingCount] = await db.select({ count: count() }).from(listingsTable).where(eq(listingsTable.status, "active"));
  const [userCount] = await db.select({ count: count() }).from(usersTable);
  const [catCount] = await db.select({ count: count() }).from(categoriesTable).where(isNull(categoriesTable.parentId));

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [todayCount] = await db.select({ count: count() }).from(listingsTable).where(gte(listingsTable.createdAt, today));

  res.json({
    totalListings: Number(listingCount?.count ?? 0),
    totalUsers: Number(userCount?.count ?? 0),
    totalCategories: Number(catCount?.count ?? 0),
    newTodayCount: Number(todayCount?.count ?? 0),
  });
});

router.get("/stats/categories", async (_req, res): Promise<void> => {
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
      listingCount: countMap.get(c.id) ?? 0,
    }))
  );
});

router.get("/stats/my-listings", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const [totalResult] = await db.select({ count: count() }).from(listingsTable).where(eq(listingsTable.userId, userId));
  const [activeResult] = await db
    .select({ count: count() })
    .from(listingsTable)
    .where(eq(listingsTable.userId, userId));

  const allListings = await db.select({ viewCount: listingsTable.viewCount, favoriteCount: listingsTable.favoriteCount })
    .from(listingsTable)
    .where(eq(listingsTable.userId, userId));

  const totalViews = allListings.reduce((sum, l) => sum + l.viewCount, 0);
  const totalFavorites = allListings.reduce((sum, l) => sum + l.favoriteCount, 0);

  const [msgCount] = await db.select({ count: count() }).from(messagesTable);

  res.json({
    totalListings: Number(totalResult?.count ?? 0),
    totalViews,
    totalMessages: 0,
    totalFavorites,
    activeListings: Number(activeResult?.count ?? 0),
  });
});

export default router;
