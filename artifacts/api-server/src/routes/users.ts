import { Router, type IRouter } from "express";
import { eq, count } from "drizzle-orm";
import { db, usersTable, listingsTable } from "@workspace/db";
import { GetUserParams, UpdateUserBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/users/:id", async (req, res): Promise<void> => {
  const params = GetUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, params.data.id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const [listingCountResult] = await db
    .select({ count: count() })
    .from(listingsTable)
    .where(eq(listingsTable.userId, user.id));

  const listingCount = Number(listingCountResult?.count ?? 0);
  const memberSince = user.createdAt.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  res.json({
    id: user.id,
    name: user.name,
    avatarUrl: user.avatarUrl,
    district: user.district,
    bio: user.bio,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
    listingCount,
    memberSince,
  });
});

router.patch("/users/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  if (req.user!.userId !== id && req.user!.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const parsed = UpdateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.name != null) updates.name = parsed.data.name;
  if (parsed.data.phone != null) updates.phone = parsed.data.phone;
  if (parsed.data.district != null) updates.district = parsed.data.district;
  if (parsed.data.bio != null) updates.bio = parsed.data.bio;
  if (parsed.data.avatarUrl != null) updates.avatarUrl = parsed.data.avatarUrl;

  const [user] = await db
    .update(usersTable)
    .set(updates)
    .where(eq(usersTable.id, id))
    .returning();

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    district: user.district,
    bio: user.bio,
    isVerified: user.isVerified,
    role: user.role,
    createdAt: user.createdAt,
  });
});

export default router;
