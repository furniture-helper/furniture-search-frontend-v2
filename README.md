This is a [Next.js](https://nextjs.org) project bootstrapped with [
`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Configuration

Set the server-only `SITE_URL` to the canonical HTTP(S) origin (without a path) used for sitemap URLs. Configure it at
build time so the generated sitemap index and its referenced sitemaps use the correct origin.

`/sitemap.xml` rewrites to the sitemap-index route, which indexes a static-pages sitemap and one sitemap per retailer
domain. The sitemap uses
`NEXT_PUBLIC_API_BASE_URL` to read domains from `/metadata` and product URLs and titles from
`/products/all?domain=<domain>`.

Set `AUTH_FRONTEND_URI` to the URL of the authentication frontend used by the Login button in the header.

Set `AUTH_TOKEN_ENDPOINT` to the complete refresh endpoint URL. On app load, the auth provider sends a `POST` request to
this URL with cookies included. A successful response must contain a non-empty string `access_token`; `email` and `role`
along with the optional `given_name` and `picture` claims are read from its JWT payload. The access token, email, role,
given name, and picture are kept in memory only and exposed through the auth context for use by components.

Set `AUTH_LOGOUT_ENDPOINT` to the complete logout endpoint URL. Logging out sends a `POST` request with cookies
included, clears the in-memory access token, and synchronizes the logout across open tabs.

## Docker

Build the standalone production image, supplying the public API, canonical site, and authentication URLs:

```bash
docker build \
  --build-arg NEXT_PUBLIC_API_BASE_URL=https://api.example.com \
  --build-arg SITE_URL=https://www.example.com \
  --build-arg AUTH_FRONTEND_URI=https://auth.example.com/login \
  --build-arg AUTH_TOKEN_ENDPOINT=https://auth.example.com/oauth/token \
  --build-arg AUTH_LOGOUT_ENDPOINT=https://auth.example.com/oauth/logout \
  -t furniture-search-frontend .
```

These values configure the app at build time; the URLs are used by the browser for API and authentication requests.
Run the image with:

```bash
docker run --rm -p 3000:3000 furniture-search-frontend
```

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically
optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions
are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use
the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme)
from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for
more details.

test