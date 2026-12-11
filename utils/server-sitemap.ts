import {getProductPagePath} from "@/utils/url-utils";
import {getCatalogMetadata} from "@/utils/server-catalog-metadata";

const STATIC_SITEMAP_ID = "static-pages";
const SITEMAP_REVALIDATE_SECONDS = 60 * 60;

type SitemapProduct = {
    title: string;
    url: string;
};

export function getSiteOrigin(): string {
    const configuredSiteUrl = process.env.SITE_URL;
    if (!configuredSiteUrl) {
        throw new Error("Site URL is not configured");
    }

    let siteUrl: URL;
    try {
        siteUrl = new URL(configuredSiteUrl);
    } catch {
        throw new Error("Site URL must be a valid absolute URL");
    }

    if (
        (siteUrl.protocol !== "http:" && siteUrl.protocol !== "https:")
        || siteUrl.pathname !== "/"
        || siteUrl.search
        || siteUrl.hash
    ) {
        throw new Error("Site URL must be an HTTP or HTTPS origin without a path");
    }

    return siteUrl.origin;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isHttpUrl(value: string): boolean {
    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

function isSitemapProductArray(value: unknown): value is SitemapProduct[] {
    return Array.isArray(value) && value.every((product) =>
        isRecord(product)
        && typeof product.title === "string"
        && product.title.trim().length > 0
        && typeof product.url === "string"
        && isHttpUrl(product.url)
    );
}

function escapeXml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

export async function getSitemapIds(): Promise<string[]> {
    const {domains} = await getCatalogMetadata();
    if (domains.includes(STATIC_SITEMAP_ID)) {
        throw new Error(`Retailer domain conflicts with reserved sitemap ID: ${STATIC_SITEMAP_ID}`);
    }

    return [STATIC_SITEMAP_ID, ...new Set(domains)];
}

export async function getSitemapLocations(id: string): Promise<string[]> {
    if (id === STATIC_SITEMAP_ID) {
        return ["/", "/tracked-sites"];
    }

    const {domains} = await getCatalogMetadata();
    if (!domains.includes(id)) {
        throw new Error(`Unknown sitemap domain: ${id}`);
    }

    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
    if (!apiBaseUrl) {
        throw new Error("API base URL is not configured");
    }

    const response = await fetch(
        `${apiBaseUrl}/products/all?domain=${encodeURIComponent(id)}`,
        {next: {revalidate: SITEMAP_REVALIDATE_SECONDS}},
    );
    if (!response.ok) {
        throw new Error(`Product sitemap request failed with status ${response.status}`);
    }

    const data: unknown = await response.json();
    if (!isSitemapProductArray(data)) {
        throw new Error("Unexpected product sitemap response format");
    }

    return data.map((product) => getProductPagePath(product.title, product.url));
}

export function toSitemapXml(type: "sitemapindex" | "urlset", locations: string[]): string {
    const entryTag = type === "sitemapindex" ? "sitemap" : "url";
    const locationEntries = locations.map((location) =>
        `  <${entryTag}><loc>${escapeXml(location)}</loc></${entryTag}>`
    ).join("\n");

    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        `<${type} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
        locationEntries,
        `</${type}>`,
        "",
    ].join("\n");
}
