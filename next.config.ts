import type {NextConfig} from "next";

const nextConfig: NextConfig = {
    /* config options here */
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
    turbopack: {
        rules: {
            "*.css": {
                loaders: ["@tailwindcss/turbopack"],
                as: "*.css",
            },
        },
    },
    images: {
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
        ],
    },
};

export default nextConfig;
