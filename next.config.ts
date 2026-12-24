import type {NextConfig} from "next";

const oneHourCacheControl = "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400";
const twelveHourCacheControl = "public, max-age=300, s-maxage=43200, stale-while-revalidate=86400";
const noStoreCacheControl = "private, no-store, max-age=0, must-revalidate";

const nextConfig: NextConfig = {
    /* config options here */
    output: "standalone",
    cacheComponents: true,
    partialPrefetching: true,
    async rewrites() {
        return {
            beforeFiles: [
                {
                    source: "/sitemap.xml",
                    destination: "/sitemap-index",
                },
            ],
        };
    },
    async headers() {
        return [
            {
                source: "/",
                headers: [
                    {
                        key: "Cache-Control",
                        value: oneHourCacheControl,
                    },
                ],
            },
            {
                source: "/tracked-sites",
                headers: [
                    {
                        key: "Cache-Control",
                        value: oneHourCacheControl,
                    },
                ],
            },
            {
                source: "/robots.txt",
                headers: [
                    {
                        key: "Cache-Control",
                        value: oneHourCacheControl,
                    },
                ],
            },
            {
                source: "/sitemap-index",
                headers: [
                    {
                        key: "Cache-Control",
                        value: twelveHourCacheControl,
                    },
                ],
            },
            {
                source: "/sitemap/:path*",
                headers: [
                    {
                        key: "Cache-Control",
                        value: twelveHourCacheControl,
                    },
                ],
            },
            {
                source: "/search/:path*",
                headers: [
                    {
                        key: "Cache-Control",
                        value: oneHourCacheControl,
                    },
                ],
            },
            {
                source: "/price-drops/:path*",
                headers: [
                    {
                        key: "Cache-Control",
                        value: oneHourCacheControl,
                    },
                ],
            },
            {
                source: "/product/:path*",
                headers: [
                    {
                        key: "Cache-Control",
                        value: twelveHourCacheControl,
                    },
                ],
            },
            {
                source: "/product/random",
                headers: [
                    {
                        key: "Cache-Control",
                        value: noStoreCacheControl,
                    },
                ],
            },
            {
                source: "/favourites",
                headers: [
                    {
                        key: "Cache-Control",
                        value: noStoreCacheControl,
                    },
                ],
            },
        ];
    },
    turbopack: {
        rules: {
            "*.css": {
                loaders: ["@tailwindcss/turbopack"],
                as: "*.css",
            },
        },
    },
    images: {
        minimumCacheTTL: 172800,
        localPatterns: [
            {
                pathname: "/**",
                search: "",
            },
            {
                pathname: "/_next/image",
            },
        ],
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '**',
            },
            {
                protocol: 'http',
                hostname: '**',
            },
        ],
    },
};

export default nextConfig;
