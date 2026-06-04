---
name: Wouter redirect pattern
description: How to safely redirect with wouter's setLocation in auth-guarded pages
---

**Rule:** Never call `setLocation("/login")` directly during render — it triggers React's "Cannot update a component while rendering a different component" error and causes a blank page.

Always wrap in `useEffect`:

```tsx
useEffect(() => {
  if (!isUserLoading && !user) setLocation("/login");
}, [isUserLoading, user, setLocation]);

if (isUserLoading || !user) return null;
```

**Why:** Wouter's `setLocation` calls `setState` on the router context, which is a different component. React 18+ strict mode detects and throws on this pattern.

**How to apply:** Any auth-guarded page that checks `useGetMe()` and redirects unauthenticated users.
