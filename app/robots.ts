import type {MetadataRoute} from "next";
import {getSiteOrigin} from "@/utils/server-sitemap";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            disallow: [
                "/product/random",
                "/favourites",
            ]
        },
        sitemap: new URL("/sitemap.xml", getSiteOrigin()).toString(),
    };
}
