---
name: Postgres text-array inserts
description: How to insert into the listings.images column, which is a PostgreSQL text[] array not jsonb
---

The `images` column in the `listings` table is defined as `text("images").array().notNull()` in Drizzle. This maps to PostgreSQL `text[]` (not `jsonb`).

**Rule:** When inserting via raw SQL, use `ARRAY[$1]` syntax, NOT `$1::jsonb`.

```sql
-- CORRECT
INSERT INTO listings (images, ...) VALUES (ARRAY[$1], ...)

-- WRONG (throws cast error silently)
INSERT INTO listings (images, ...) VALUES ($1::jsonb, ...)
```

**Why:** The column is a native Postgres array type. JSON cast fails at runtime without raising a visible error in the code_execution sandbox — it just inserts 0 rows silently.

**How to apply:** Any time you seed listings data via raw SQL or executeSql in the code_execution sandbox.
