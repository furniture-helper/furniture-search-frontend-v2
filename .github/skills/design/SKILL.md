---
name: design
description: Design and implement polished, responsive UI for this Sri Lankan product search and price-comparison app while preserving its visual identity and accessibility.
---

# Product UI design

Use this skill when creating or substantially updating a page, component, or interaction. Inspect the current route and
neighboring components first, then implement the design in the repository rather than stopping at a proposal.

## Product and visual direction

- Design for a focused shopping utility: help people search products, compare Sri Lankan retailers, understand
  availability and price history, and reach a product quickly.
- Keep the experience lightweight, clear, and product-led. Use strong hierarchy and purposeful whitespace; avoid generic
  dashboard layouts, decorative clutter, and unnecessary card chrome.
- Preserve the current identity unless a redesign is requested: white/neutral surfaces, dark readable text, blue
  `--accent` (`#1A73E8`), navy `--accent-2` (`#283350`), existing CSS theme tokens, and LKR price presentation.
- Extend the existing typography and component language rather than replacing global fonts, tokens, or the overall shell
  for a local feature.
- Use product imagery as meaningful content, not decoration. Keep image proportions sensible, use `next/image`, and
  provide meaningful alt text or an empty alt when an image is purely decorative.
- Sharp edges should be used - minimize the use of rounded corners, shadows, and gradients. Avoid unnecessary visual
  effects that distract from the product content.

## Layout and interaction

- Start with the key task and its primary action. Keep search prominent, comparison prices easy to scan, and secondary
  metadata visually quieter.
- Design mobile-first and verify that layouts remain usable at narrow widths as well as desktop widths. Avoid fixed
  widths that cause overflow; use responsive Tailwind utilities and sensible content bounds.
- Include complete states when relevant: loading, API error, no results, filtered-empty, unavailable/out-of-stock, and
  disabled controls. Make state changes understandable without relying on color alone.
- Prefer existing components in `components/ui/` and `components/elements/`; the UI uses Tailwind CSS 4, shadcn
  `base-nova` with Base UI, and Lucide icons. Add dependencies only when existing tools cannot meet the need.
- Extract controls that may be used across layouts or features into `components/ui/` as reusable, prop-based primitives.
  Keep route-specific composition in `components/elements/` or `app/`.
- Use semantic headings, landmarks, labels, and buttons/links appropriate to the action. Ensure keyboard operation,
  visible focus, sufficient contrast, and accessible names for icon-only controls.
- Keep motion subtle and functional; honor `prefers-reduced-motion` when adding animation. Do not make hover the only
  way to reveal important content.
- Preserve the global header/footer shell and established route behavior unless the requested design specifically
  changes them.

## Implementation check

- Keep visual changes scoped to the feature; avoid global CSS changes unless the design requirement truly applies
  site-wide.
- Check interaction behavior and responsive classes in the affected components. Run `npm run lint`; run `npm run build`
  if routing or rendering is affected.
