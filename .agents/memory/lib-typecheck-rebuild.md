---
name: Lib typecheck rebuild requirement
description: Must run typecheck:libs after any lib/db schema change before artifact typechecks
---

**Rule:** After any change to a `lib/*` package (especially `lib/db/src/schema/`), always run `pnpm run typecheck:libs` before running artifact-level typechecks.

```bash
pnpm run typecheck:libs   # rebuild lib declarations
pnpm --filter @workspace/api-server run typecheck  # now safe
```

**Why:** `lib/*` packages are composite and emit declarations. Artifacts import from their `.d.ts` output. If the output is stale (e.g., after adding new table exports), the artifact typecheck fails with "Module has no exported member" even though the source is correct.

**How to apply:** Any time you add/rename exports in a lib package before checking artifacts that consume it.
