import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { eq, count, ilike, gte, desc } from "drizzle-orm";
import { db, listingsTable, usersTable, categoriesTable, messagesTable } from "@workspace/db";
import {
  AdminGetListingsQueryParams,
  AdminUpdateListingStatusParams,
  AdminUpdateListingStatusBody,
  AdminGetUsersQueryParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return;
  }
  next();
}

router.get("/admin/listings", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const parsed = AdminGetListingsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { status, page = 1 } = parsed.data;
  const limit = 20;
  const offset = (page - 1) * limit;

  const rows = await db
    .select()
    .from(listingsTable)
    .where(status ? eq(listingsTable.status, status) : undefined)
    .orderBy(desc(listingsTable.createdAt))
    .limit(limit)
    .offset(offset);

  const [countResult] = await db.select({ count: count() }).from(listingsTable);

  const data = await Promise.all(
    rows.map(async (l) => {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.id, l.userId));
      const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, l.categoryId));
      return {
        id: l.id,
        title: l.title,
        price: l.price ? parseFloat(l.price) : null,
        isNegotiable: l.isNegotiable,
        district: l.district,
        categoryId: l.categoryId,
        categoryName: cat?.name ?? "",
        userId: l.userId,
        userName: user?.name ?? "",
        userAvatarUrl: user?.avatarUrl ?? null,
        images: l.images ?? [],
        condition: l.condition ?? null,
        status: l.status,
        isPromoted: l.isPromoted,
        promotionType: l.promotionType ?? null,
        viewCount: l.viewCount,
        favoriteCount: l.favoriteCount,
        createdAt: l.createdAt,
        expiresAt: l.expiresAt ?? null,
      };
    })
  );

  res.json({ data, total: Number(countResult?.count ?? 0), page, limit });
});

router.patch("/admin/listings/:id/status", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = AdminUpdateListingStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = AdminUpdateListingStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [listing] = await db
    .update(listingsTable)
    .set({ status: parsed.data.status })
    .where(eq(listingsTable.id, params.data.id))
    .returning();

  if (!listing) {
    res.status(404).json({ error: "Listing not found" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, listing.userId));
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, listing.categoryId));

  res.json({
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
  });
});

router.get("/admin/users", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const parsed = AdminGetUsersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { page = 1, q } = parsed.data;
  const limit = 20;
  const offset = (page - 1) * limit;

  const users = await db
    .select()
    .from(usersTable)
    .where(q ? ilike(usersTable.name, `%${q}%`) : undefined)
    .orderBy(desc(usersTable.createdAt))
    .limit(limit)
    .offset(offset);

  const [countResult] = await db.select({ count: count() }).from(usersTable);

  const data = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    avatarUrl: u.avatarUrl,
    district: u.district,
    bio: u.bio,
    isVerified: u.isVerified,
    role: u.role,
    createdAt: u.createdAt,
  }));

  res.json({ data, total: Number(countResult?.count ?? 0), page, limit });
});

router.get("/admin/stats", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const [userCount] = await db.select({ count: count() }).from(usersTable);
  const [listingCount] = await db.select({ count: count() }).from(listingsTable);
  const [activeCount] = await db.select({ count: count() }).from(listingsTable).where(eq(listingsTable.status, "active"));
  const [pendingCount] = await db.select({ count: count() }).from(listingsTable).where(eq(listingsTable.status, "pending"));
  const [msgCount] = await db.select({ count: count() }).from(messagesTable);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [newUsersToday] = await db.select({ count: count() }).from(usersTable).where(gte(usersTable.createdAt, today));
  const [newListingsToday] = await db.select({ count: count() }).from(listingsTable).where(gte(listingsTable.createdAt, today));

  res.json({
    totalUsers: Number(userCount?.count ?? 0),
    totalListings: Number(listingCount?.count ?? 0),
    activeListings: Number(activeCount?.count ?? 0),
    pendingListings: Number(pendingCount?.count ?? 0),
    totalMessages: Number(msgCount?.count ?? 0),
    newUsersToday: Number(newUsersToday?.count ?? 0),
    newListingsToday: Number(newListingsToday?.count ?? 0),
  });
});

export default router;
