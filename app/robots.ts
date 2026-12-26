import type {MetadataRoute} from "next";
import {getSiteOrigin} from "@/utils/server-sitemap";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: [
                    "GPTBot",
                    "ClaudeBot",
                    "Google-Extended",
                    "Bytespider",
                    "Meta-ExternalAgent",
                ],
                disallow: "/",
            },
            {
                userAgent: "*",
                disallow: [
                    "/product/random",
                    "/favourites",
                    "/notifications/preferences",
                ],
            },
        ],
        sitemap: new URL("/sitemap.xml", getSiteOrigin()).toString(),
    };
}
