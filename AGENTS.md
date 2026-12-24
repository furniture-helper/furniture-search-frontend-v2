# Repository guidance

## Project shape

- This is a Next.js 16 App Router application using React 19 and strict TypeScript.
- Route entry points live in `app/`; reusable feature UI lives in `components/elements/`; shared primitives live in
  `components/ui/`.
- Browser-facing data hooks live in `hooks/`. Shared product types are in `types/ProductTypes.ts`, and formatting, URL,
  and product helpers are in `utils/`.
- Use the `@/*` path alias for imports. Keep route-specific UI near its route and reuse existing components and helpers
  where they fit.

## Next.js and React

- Prefer Server Components. Add `"use client"` only for state, effects, event handlers, browser APIs, or client-only
  libraries.
- Keep client boundaries as small as practical; pass serializable data and callbacks only where the component model
  allows them.
- In App Router pages and layouts, treat `params` and `searchParams` as asynchronous values and await them.
- Components using `useSearchParams` must be placed under an appropriate `Suspense` boundary.
- Use Next.js navigation and rendering conventions (`Link`, `Image`, metadata exports) for new code. Preserve
  external-link safety attributes for links that open a new tab.
- Do not assume fetch caching or route dynamism. Follow the repository's Next.js 16 configuration and choose
  caching/revalidation behavior deliberately for the data involved.
- Use `NEXT_PUBLIC_API_BASE_URL` for browser-accessible API requests. Do not hard-code API hosts or expose server-only
  credentials. Check `response.ok`, validate untrusted JSON at the boundary, and surface useful loading and error
  states.
- Keep TypeScript strict: prefer explicit response/domain types, `unknown` plus runtime guards for untrusted data, and
  narrow types over unsafe casts.

## UI and styling

- Use Tailwind CSS 4 utilities and the theme tokens defined in `app/globals.css`; avoid introducing a competing styling
  system or duplicating token values.
- Reuse the components in `components/ui/` before adding a new primitive. This project uses shadcn's `base-nova` setup
  backed by Base UI and Lucide icons.
- Place reusable interactive controls and visual primitives in `components/ui/`, even when a first use case is in the
  header or a feature page. Keep them prop-based and free of route-specific layout assumptions so they can be reused.
- Use `components.json` aliases and existing component patterns when extending the UI. Keep shared primitives generic
  and feature-specific styling in feature components.
- Use `next/image` for product and brand imagery, provide meaningful alt text, and retain a useful fallback where remote
  data may omit an image.
- Make interactive controls keyboard accessible, label icon-only controls, provide visible focus states, and preserve
  clear loading, empty, error, and disabled states.
- Give every page a useful meta description, using route-specific descriptions when available and a meaningful
  inherited fallback for dynamic or unavailable content.
- Ensure every button and link has a discernible accessible name, using visible text where possible and an accessible
  label for icon-only controls. Avoid nesting interactive buttons and links.
- Preserve the product's lightweight, minimal shopping-comparison character and existing accent/color tokens unless a
  task explicitly calls for a redesign. Prices are displayed in LKR.
- Respect responsive layouts and reduced-motion preferences when adding layout or animation behavior.

## Validation

- Run `npm run lint` for code changes. Run `npm run build` when changes affect routing, rendering, configuration, or
  production behavior.
- There is no test script currently defined in `package.json`; do not claim tests were run unless a test runner is added
  and used.
- Keep changes focused. Do not edit `.env`, generated `.next/` output, or dependency lockfiles unless the task requires
  it.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read
the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next`
package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at
`node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted
change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
