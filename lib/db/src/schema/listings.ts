import { pgTable, text, serial, integer, timestamp, boolean, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const listingsTable = pgTable("listings", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: numeric("price", { precision: 14, scale: 2 }),
  isNegotiable: boolean("is_negotiable").notNull().default(false),
  categoryId: integer("category_id").notNull(),
  subcategoryId: integer("subcategory_id"),
  userId: integer("user_id").notNull(),
  district: text("district").notNull(),
  city: text("city"),
  condition: text("condition"),
  images: text("images").array().notNull().default([]),
  status: text("status").notNull().default("active"),
  isPromoted: boolean("is_promoted").notNull().default(false),
  promotionType: text("promotion_type"),
  promotionExpiresAt: timestamp("promotion_expires_at", { withTimezone: true }),
  viewCount: integer("view_count").notNull().default(0),
  favoriteCount: integer("favorite_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
});

export const insertListingSchema = createInsertSchema(listingsTable).omit({ id: true, createdAt: true, updatedAt: true, viewCount: true, favoriteCount: true });
export type InsertListing = z.infer<typeof insertListingSchema>;
export type Listing = typeof listingsTable.$inferSelect;
