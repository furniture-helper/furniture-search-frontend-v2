import type {NextConfig} from "next";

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
                source: "/product/:path*",
                headers: [
                    {
                        key: "Cache-Control",
                        value: "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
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
