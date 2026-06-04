---
name: Orval sub-resource naming collision
description: Avoid sub-resource endpoints in OpenAPI that cause TS2308 naming collisions in Orval codegen
---

**Rule:** Do not define sub-resource endpoints like `/users/{id}/listings` or `/categories/{id}/listings` alongside a main `/listings` endpoint. Orval generates `GetUserListingsParams` and `GetCategoryListingsParams` types that collide with the same names in the generated `types/` barrel, causing TS2308 errors.

**Fix:** Remove the sub-resource endpoints from the spec. Instead, add query parameters on the main resource (e.g., `userId` on `GET /listings`).

**Why:** Orval deduplicates type names based on the operation's last path segment, so two operations both producing `*ListingsParams` types creates a naming collision in the barrel export.

**How to apply:** When adding new filtered list endpoints — always use query params on the root resource, not nested sub-paths.
