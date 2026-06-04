import { Router, type IRouter } from "express";
import { eq, and, gte, lte, ilike, desc, asc, count, sql } from "drizzle-orm";
import { db, listingsTable, usersTable, categoriesTable, favoritesTable } from "@workspace/db";
import {
  GetListingsQueryParams,
  CreateListingBody,
  GetListingParams,
  UpdateListingParams,
  UpdateListingBody,
  DeleteListingParams,
  PromoteListingParams,
  PromoteListingBody,
  RenewListingParams,
} from "@workspace/api-zod";
import { requireAuth, optionalAuth } from "../middlewares/auth";

const router: IRouter = Router();

async function buildListingResponse(listing: typeof listingsTable.$inferSelect, userId?: number) {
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
}

router.get("/listings", optionalAuth, async (req, res): Promise<void> => {
  const parsed = GetListingsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { q, category, district, minPrice, maxPrice, condition, sort, page = 1, limit = 20, promoted, userId } = parsed.data;

  const conditions = [];
  conditions.push(eq(listingsTable.status, "active"));

  if (q) conditions.push(ilike(listingsTable.title, `%${q}%`));
  if (category) conditions.push(eq(listingsTable.categoryId, category));
  if (district) conditions.push(eq(listingsTable.district, district));
  if (minPrice != null) conditions.push(gte(sql`${listingsTable.price}::numeric`, minPrice));
  if (maxPrice != null) conditions.push(lte(sql`${listingsTable.price}::numeric`, maxPrice));
  if (condition) conditions.push(eq(listingsTable.condition, condition));
  if (promoted) conditions.push(eq(listingsTable.isPromoted, true));
  if (userId) conditions.push(eq(listingsTable.userId, userId));

  const whereClause = and(...conditions);

  const [{ total }] = await db
    .select({ total: count() })
    .from(listingsTable)
    .where(whereClause);

  let orderBy;
  if (sort === "price_asc") orderBy = asc(sql`${listingsTable.price}::numeric`);
  else if (sort === "price_desc") orderBy = desc(sql`${listingsTable.price}::numeric`);
  else if (sort === "oldest") orderBy = asc(listingsTable.createdAt);
  else orderBy = desc(listingsTable.createdAt);

  const offset = (page - 1) * limit;
  const rows = await db
    .select()
    .from(listingsTable)
    .where(whereClause)
    .orderBy(desc(listingsTable.isPromoted), orderBy)
    .limit(limit)
    .offset(offset);

  const data = await Promise.all(rows.map((l) => buildListingResponse(l, req.user?.userId)));

  res.json({ data, total: Number(total), page, limit });
});

router.post("/listings", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateListingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 60);

  const [listing] = await db.insert(listingsTable).values({
    title: parsed.data.title,
    description: parsed.data.description,
    price: parsed.data.price != null ? String(parsed.data.price) : null,
    isNegotiable: parsed.data.isNegotiable ?? false,
    categoryId: parsed.data.categoryId,
    subcategoryId: parsed.data.subcategoryId ?? null,
    userId: req.user!.userId,
    district: parsed.data.district,
    city: parsed.data.city ?? null,
    condition: parsed.data.condition ?? null,
    images: parsed.data.images,
    status: "active",
    expiresAt,
  }).returning();

  const data = await buildListingResponse(listing);
  res.status(201).json(data);
});

router.get("/listings/featured", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(listingsTable)
    .where(and(eq(listingsTable.status, "active"), eq(listingsTable.isPromoted, true)))
    .orderBy(desc(listingsTable.createdAt))
    .limit(8);

  const data = await Promise.all(rows.map((l) => buildListingResponse(l)));
  res.json(data);
});

router.get("/listings/trending", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(listingsTable)
    .where(eq(listingsTable.status, "active"))
    .orderBy(desc(listingsTable.viewCount))
    .limit(8);

  const data = await Promise.all(rows.map((l) => buildListingResponse(l)));
  res.json(data);
});

router.get("/listings/:id", optionalAuth, async (req, res): Promise<void> => {
  const params = GetListingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [listing] = await db.select().from(listingsTable).where(eq(listingsTable.id, params.data.id));
  if (!listing) {
    res.status(404).json({ error: "Listing not found" });
    return;
  }

  // Increment view count
  await db.update(listingsTable).set({ viewCount: listing.viewCount + 1 }).where(eq(listingsTable.id, listing.id));

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, listing.userId));
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, listing.categoryId));

  let subcat = null;
  if (listing.subcategoryId) {
    const [sc] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, listing.subcategoryId));
    subcat = sc;
  }

  const [listingCountResult] = await db.select({ count: count() }).from(listingsTable).where(eq(listingsTable.userId, listing.userId));
  const memberSince = user?.createdAt.toLocaleDateString("en-US", { month: "long", year: "numeric" }) ?? "";

  let isFavorited = false;
  if (req.user) {
    const [fav] = await db.select().from(favoritesTable).where(
      and(eq(favoritesTable.userId, req.user.userId), eq(favoritesTable.listingId, listing.id))
    );
    isFavorited = !!fav;
  }

  // Similar listings
  const similarRows = await db
    .select()
    .from(listingsTable)
    .where(and(eq(listingsTable.categoryId, listing.categoryId), eq(listingsTable.status, "active")))
    .orderBy(desc(listingsTable.createdAt))
    .limit(4);

  const similarListings = await Promise.all(
    similarRows.filter((r) => r.id !== listing.id).slice(0, 4).map((l) => buildListingResponse(l))
  );

  res.json({
    id: listing.id,
    title: listing.title,
    description: listing.description,
    price: listing.price ? parseFloat(listing.price) : null,
    isNegotiable: listing.isNegotiable,
    district: listing.district,
    city: listing.city ?? null,
    categoryId: listing.categoryId,
    categoryName: cat?.name ?? "",
    subcategoryId: listing.subcategoryId ?? null,
    subcategoryName: subcat?.name ?? null,
    userId: listing.userId,
    userName: user?.name ?? "",
    userAvatarUrl: user?.avatarUrl ?? null,
    userPhone: user?.phone ?? null,
    userIsVerified: user?.isVerified ?? false,
    userMemberSince: memberSince,
    userListingCount: Number(listingCountResult?.count ?? 0),
    images: listing.images ?? [],
    condition: listing.condition ?? null,
    status: listing.status,
    isPromoted: listing.isPromoted,
    promotionType: listing.promotionType ?? null,
    viewCount: listing.viewCount + 1,
    favoriteCount: listing.favoriteCount,
    isFavorited,
    createdAt: listing.createdAt,
    expiresAt: listing.expiresAt ?? null,
    similarListings,
  });
});

router.patch("/listings/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateListingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [existing] = await db.select().from(listingsTable).where(eq(listingsTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Listing not found" });
    return;
  }
  if (existing.userId !== req.user!.userId && req.user!.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const parsed = UpdateListingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.title != null) updates.title = parsed.data.title;
  if (parsed.data.description != null) updates.description = parsed.data.description;
  if (parsed.data.price !== undefined) updates.price = parsed.data.price != null ? String(parsed.data.price) : null;
  if (parsed.data.isNegotiable != null) updates.isNegotiable = parsed.data.isNegotiable;
  if (parsed.data.district != null) updates.district = parsed.data.district;
  if (parsed.data.city !== undefined) updates.city = parsed.data.city ?? null;
  if (parsed.data.condition != null) updates.condition = parsed.data.condition;
  if (parsed.data.images != null) updates.images = parsed.data.images;

  const [listing] = await db
    .update(listingsTable)
    .set(updates)
    .where(eq(listingsTable.id, params.data.id))
    .returning();

  const data = await buildListingResponse(listing);
  res.json(data);
});

router.delete("/listings/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteListingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [existing] = await db.select().from(listingsTable).where(eq(listingsTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Listing not found" });
    return;
  }
  if (existing.userId !== req.user!.userId && req.user!.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  await db.update(listingsTable).set({ status: "deleted" }).where(eq(listingsTable.id, params.data.id));
  res.json({ message: "Listing deleted" });
});

router.post("/listings/:id/promote", requireAuth, async (req, res): Promise<void> => {
  const params = PromoteListingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = PromoteListingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  const [listing] = await db
    .update(listingsTable)
    .set({ isPromoted: true, promotionType: parsed.data.promotionType, promotionExpiresAt: expiresAt })
    .where(eq(listingsTable.id, params.data.id))
    .returning();

  const data = await buildListingResponse(listing);
  res.json(data);
});

router.post("/listings/:id/renew", requireAuth, async (req, res): Promise<void> => {
  const params = RenewListingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 60);

  const [listing] = await db
    .update(listingsTable)
    .set({ status: "active", expiresAt })
    .where(eq(listingsTable.id, params.data.id))
    .returning();

  const data = await buildListingResponse(listing);
  res.json(data);
});

export default router;
