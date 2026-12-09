---
name: nextjs-app-router
description: Build or change routes, layouts, data loading, navigation, metadata, or client/server component boundaries in this repository's Next.js App Router application.
---

# Next.js App Router in this repository

Use this skill when implementing or debugging Next.js application behavior here. First inspect the relevant route, its components, and any related hooks; follow existing product behavior unless the task asks to change it.

## Runtime and structure

- The project uses Next.js 16.4, React 19, the App Router, and strict TypeScript.
- Route files belong in `app/`. Shared feature components belong in `components/elements/`; reusable UI primitives belong in `components/ui/`.
- Use the `@/*` import alias. Keep feature data hooks in `hooks/` and shared product data shapes in `types/ProductTypes.ts`.
- Prefer Server Components; mark only interactive/browser-dependent components with `"use client"`.
- App Router `params` and `searchParams` are asynchronous. Await them in server pages/layouts.
- A component that calls `useSearchParams` needs a `Suspense` boundary. Follow the product route's existing boundary/spinner pattern when applicable.
- Export route metadata with Next.js `Metadata` types where page metadata needs to change.

## Data and navigation

- The browser API base is `process.env.NEXT_PUBLIC_API_BASE_URL`. Keep credentials and private configuration out of client code.
- Existing product hooks use `fetch`, check `response.ok`, convert API response shapes into app types, and expose loading/error state. Reuse that pattern when extending similar client-side flows.
- Treat API JSON as untrusted: receive it as `unknown`, validate its shape, and report malformed responses instead of silently rendering guessed data.
- For new server-rendered route data, prefer loading in the Server Component when it suits the UX; do not move existing client interactions server-side without preserving behavior.
- Decide caching and revalidation explicitly. The project enables Next.js 16 cache components and partial prefetching; do not add cache directives or assume defaults without checking the route's freshness requirements.
- Use `next/link` for internal navigation and `next/image` for product imagery. External retailer links should remain explicit external links and use `rel="noopener noreferrer"` when opening a new tab.
- Keep URL encoding/decoding and product route construction in the shared helpers in `utils/` rather than duplicating route string logic.

## UI and quality

- Reuse existing loading spinner, toast, button, form, and feedback components before adding alternatives.
- Render distinct loading, error, empty, and success states for asynchronous screens.
- Preserve strict types and run `npm run lint`; run `npm run build` for changes that affect route or production behavior.
- No test script is defined in `package.json` at present.
