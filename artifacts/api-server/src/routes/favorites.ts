import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, favoritesTable, listingsTable, usersTable, categoriesTable } from "@workspace/db";
import { AddFavoriteParams, RemoveFavoriteParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/favorites", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const favorites = await db
    .select()
    .from(favoritesTable)
    .where(eq(favoritesTable.userId, userId))
    .orderBy(desc(favoritesTable.createdAt));

  const result = await Promise.all(
    favorites.map(async (fav) => {
      const [listing] = await db.select().from(listingsTable).where(eq(listingsTable.id, fav.listingId));
      if (!listing) return null;
      const [user] = await db.select().from(usersTable).where(eq(usersTable.id, listing.userId));
      const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, listing.categoryId));
      return {
        id: listing.id,
        title: listing.title,
        price: listing.price ? parseFloat(listing.price) : null,
        isNegotiable: listing.isNegotiable,
        district: listing.district,
        categoryId: listing.categoryId,
        categoryName: cat?.name ?? "",
        userId: listing.userId,
        userName: user?.name ?? "",
        userAvatarUrl: user?.avatarUrl ?? null,
        images: listing.images ?? [],
        condition: listing.condition ?? null,
        status: listing.status,
        isPromoted: listing.isPromoted,
        promotionType: listing.promotionType ?? null,
        viewCount: listing.viewCount,
        favoriteCount: listing.favoriteCount,
        createdAt: listing.createdAt,
        expiresAt: listing.expiresAt ?? null,
      };
    })
  );

  res.json(result.filter(Boolean));
});

router.post("/favorites/:listingId", requireAuth, async (req, res): Promise<void> => {
  const params = AddFavoriteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const userId = req.user!.userId;
  const { listingId } = params.data;

  const [existing] = await db
    .select()
    .from(favoritesTable)
    .where(and(eq(favoritesTable.userId, userId), eq(favoritesTable.listingId, listingId)));

  if (!existing) {
    await db.insert(favoritesTable).values({ userId, listingId });
    await db
      .update(listingsTable)
      .set({ favoriteCount: (await db.select().from(listingsTable).where(eq(listingsTable.id, listingId)))[0]?.favoriteCount + 1 || 1 })
      .where(eq(listingsTable.id, listingId));
  }

  res.json({ message: "Added to favorites" });
});

router.delete("/favorites/:listingId", requireAuth, async (req, res): Promise<void> => {
  const params = RemoveFavoriteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const userId = req.user!.userId;
  const { listingId } = params.data;

  await db
    .delete(favoritesTable)
    .where(and(eq(favoritesTable.userId, userId), eq(favoritesTable.listingId, listingId)));

  res.json({ message: "Removed from favorites" });
});

export default router;
