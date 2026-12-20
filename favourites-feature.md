# Favourites feature

## Summary

Provide a **Favourites** feature that lets users save products for later. Signed-in users use the authenticated
`/favourites` API as the source of truth; signed-out users keep favourites in browser `localStorage` under the stable
`favourites` key. When a user signs in, any local favourites are submitted to the API in the background and then
removed from local storage.

## User journeys

1. On a product page, the user activates a star to add the product to Favourites.
2. Activating the star again removes the product from Favourites.
3. The user opens the dedicated `/favourites` page from the main navigation.
4. The Favourites page shows all saved products and allows the user to remove individual products.
5. Selecting a saved product opens its existing product page.

## Behaviour and state

- Persist favourites across page reloads and navigation.
- For signed-out users, store an array containing only unique source product URLs in `localStorage`; allow at most 10.
- For signed-in users, use `GET /favourites`, `POST /favourites` and `DELETE /favourites` with bearer authentication.
- Send `{ "product_url": "<url>" }` as the request body for POST and DELETE.
- Treat the authenticated API list as authoritative; do not display local-storage items for signed-in users.
- Migrate signed-out local entries with POST requests after sign-in. Suppress migration errors and remove the local
  storage key after all attempts settle.
- If an authenticated POST returns 409, explain that the maximum has been reached and link to `/favourites`.
- Do not persist product titles, prices, images, availability, or any other API-derived fields.
- Use the product's canonical `url` as its unique identity. Prevent duplicate entries when adding a product.
- Preserve the most recently favourited product first, or another consistent explicit ordering, and maintain that
  ordering after reloads.
- When a product is removed, remove only that product and update the UI immediately.
- Gracefully handle missing, malformed, outdated, or unavailable `localStorage` data. Invalid entries should be
  ignored or safely reset without crashing the page.
- Show an explicit error and retry option if the authenticated favourites list cannot be loaded.
- Keep the in-memory state and rendered UI synchronised across product and Favourites pages.
- Optionally listen for storage events so favourites added or removed in another tab are reflected in open tabs.

## Product page UI

- Place a star button to the left of the existing copy URL button.
- Use Lucide's `StarIcon` for the control.
- Render a filled star for a favourited product and an outlined star for a non-favourited product.
- The button must expose a clear accessible name, such as **Add to favourites** or **Remove from favourites**, and its
  tooltip or visually associated text must reflect the current state.
- Provide immediate visual feedback for both states and expose state changes to assistive technology.
- Prevent layout shift and keep the control usable on small screens.
- Loading or hydration must not flash an incorrect favourite state. After the client state is loaded, the control should
  reflect the stored value.

## Favourites page

- Add an `/favourites` route with a page title and appropriate metadata.
- Render each saved product in a responsive list or card grid using the existing product presentation patterns.
- Fetch each saved product's current details from the API whenever the Favourites page is loaded or reloaded.
- Refresh title, price, image, store/domain, availability, and all other displayed product details from the API
  response;
  never render persisted price or availability snapshots.
- Include the current product image, title, price, domain/store, and a remove control where practical.
- Link the product title/image or an explicit View button to the existing product route.
- For an empty favourites list, show a useful empty state with guidance to browse/search products and a link back to
  the main page.
- Handle loading and failed API requests per saved URL; a stale or unavailable product should not break the page.
- Do not expose a separate destructive confirmation unless the team decides bulk removal is needed.

## Navigation

- Add a Favourites link/button to the right side of the main header.
- Use an outlined blue star in the navigation, consistent with the site's accent colour and existing header styles.
- The control must include an accessible label (for example, **Favourites**) and, where appropriate, a count badge.
- The navigation control must remain visible and usable on mobile, tablet, and desktop.
- Mark the Favourites route as current in the navigation using `aria-current="page"` where applicable.

## Reuse and implementation recommendations

- Implement a small React hook or context for reading and updating favourites so storage logic is not duplicated.
- Use the existing `Product` type and Tailwind/shadcn conventions; reuse existing product-card/list components where
  possible.
- Use a stable utility for serialising, parsing, and validating favourite URLs.
- Store only canonical source URLs in `localStorage`; retrieve complete current product details through the existing
  product API (`/products?url=...`) when rendering the Favourites page.
- Avoid storing derived UI state or cached API fields in `localStorage`.
- Keep all storage access behind client-side code to avoid Next.js server hydration issues.

## Acceptance criteria

- [ ] A product can be added and removed from the product page.
- [ ] The star is outlined when the product is not a favourite and filled when it is.
- [ ] Signed-out favourites remain saved after a full page reload and browser navigation, up to 10 items.
- [ ] Signed-in favourites are loaded from and persisted through the API.
- [ ] Signing in migrates local favourites in the background, suppresses migration errors, and clears local storage when
  all migration attempts complete.
- [ ] A 409 add response and a local-storage limit both explain the limit and link to the Favourites page.
- [ ] An authenticated list-load failure has a retry action.
- [ ] `localStorage` contains source URLs only, with no persisted price, availability, title, or image snapshots.
- [ ] Reloading `/favourites` fetches current product details from the API for every saved URL.
- [ ] Opening `/favourites` shows every saved product without duplicates.
- [ ] Removing a product from `/favourites` removes it immediately and persists the change.
- [ ] The Favourites page has a clear, styled empty state after the last removal.
- [ ] The main navigation contains a working, accessible right-aligned Favourites control.
- [ ] Malformed or unavailable `localStorage` does not crash the app.
- [ ] The feature is usable with keyboard navigation and has accessible names and state feedback.
- [ ] The UI is responsive and visually consistent with existing product and header components.