import { Router, type IRouter } from "express";
import { eq, and, or, desc, count } from "drizzle-orm";
import { db, conversationsTable, messagesTable, listingsTable, usersTable } from "@workspace/db";
import { CreateConversationBody, GetMessagesParams, SendMessageParams, SendMessageBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/conversations", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const convs = await db
    .select()
    .from(conversationsTable)
    .where(or(eq(conversationsTable.buyerId, userId), eq(conversationsTable.sellerId, userId)))
    .orderBy(desc(conversationsTable.updatedAt));

  const result = await Promise.all(
    convs.map(async (conv) => {
      const otherUserId = conv.buyerId === userId ? conv.sellerId : conv.buyerId;
      const [listing] = await db.select().from(listingsTable).where(eq(listingsTable.id, conv.listingId));
      const [otherUser] = await db.select().from(usersTable).where(eq(usersTable.id, otherUserId));

      const [lastMsg] = await db
        .select()
        .from(messagesTable)
        .where(eq(messagesTable.conversationId, conv.id))
        .orderBy(desc(messagesTable.createdAt))
        .limit(1);

      const [unreadResult] = await db
        .select({ count: count() })
        .from(messagesTable)
        .where(and(eq(messagesTable.conversationId, conv.id), eq(messagesTable.isRead, false)));
      const unreadCount = Number(unreadResult?.count ?? 0);

      return {
        id: conv.id,
        listingId: conv.listingId,
        listingTitle: listing?.title ?? "",
        listingImage: listing?.images?.[0] ?? null,
        listingPrice: listing?.price ? parseFloat(listing.price) : null,
        otherUserId,
        otherUserName: otherUser?.name ?? "",
        otherUserAvatarUrl: otherUser?.avatarUrl ?? null,
        lastMessage: lastMsg?.content ?? null,
        unreadCount,
        createdAt: conv.createdAt,
      };
    })
  );

  res.json(result);
});

router.post("/conversations", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateConversationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const buyerId = req.user!.userId;
  const [listing] = await db.select().from(listingsTable).where(eq(listingsTable.id, parsed.data.listingId));
  if (!listing) {
    res.status(404).json({ error: "Listing not found" });
    return;
  }

  // Check if conversation already exists
  const [existing] = await db
    .select()
    .from(conversationsTable)
    .where(and(eq(conversationsTable.listingId, listing.id), eq(conversationsTable.buyerId, buyerId)));

  let conv = existing;
  if (!conv) {
    [conv] = await db.insert(conversationsTable).values({
      listingId: listing.id,
      buyerId,
      sellerId: listing.userId,
    }).returning();
  }

  // Send initial message
  await db.insert(messagesTable).values({
    conversationId: conv.id,
    senderId: buyerId,
    content: parsed.data.message,
    isRead: false,
  });

  const [otherUser] = await db.select().from(usersTable).where(eq(usersTable.id, listing.userId));
  res.status(201).json({
    id: conv.id,
    listingId: listing.id,
    listingTitle: listing.title,
    listingImage: listing.images?.[0] ?? null,
    listingPrice: listing.price ? parseFloat(listing.price) : null,
    otherUserId: listing.userId,
    otherUserName: otherUser?.name ?? "",
    otherUserAvatarUrl: otherUser?.avatarUrl ?? null,
    lastMessage: parsed.data.message,
    unreadCount: 0,
    createdAt: conv.createdAt,
  });
});

router.get("/conversations/:id/messages", requireAuth, async (req, res): Promise<void> => {
  const params = GetMessagesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const msgs = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, params.data.id))
    .orderBy(messagesTable.createdAt);

  // Mark messages as read
  await db
    .update(messagesTable)
    .set({ isRead: true })
    .where(and(eq(messagesTable.conversationId, params.data.id)));

  const result = await Promise.all(
    msgs.map(async (m) => {
      const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, m.senderId));
      return {
        id: m.id,
        conversationId: m.conversationId,
        senderId: m.senderId,
        senderName: sender?.name ?? "",
        senderAvatarUrl: sender?.avatarUrl ?? null,
        content: m.content,
        createdAt: m.createdAt,
        isRead: m.isRead,
      };
    })
  );

  res.json(result);
});

router.post("/conversations/:id/messages", requireAuth, async (req, res): Promise<void> => {
  const params = SendMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [msg] = await db.insert(messagesTable).values({
    conversationId: params.data.id,
    senderId: req.user!.userId,
    content: parsed.data.content,
    isRead: false,
  }).returning();

  // Update conversation updated_at
  await db.update(conversationsTable).set({ updatedAt: new Date() }).where(eq(conversationsTable.id, params.data.id));

  const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
  res.status(201).json({
    id: msg.id,
    conversationId: msg.conversationId,
    senderId: msg.senderId,
    senderName: sender?.name ?? "",
    senderAvatarUrl: sender?.avatarUrl ?? null,
    content: msg.content,
    createdAt: msg.createdAt,
    isRead: msg.isRead,
  });
});

export default router;
