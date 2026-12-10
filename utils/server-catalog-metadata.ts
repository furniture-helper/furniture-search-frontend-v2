import type {CatalogMetadata} from "@/types/CatalogMetadata";

const CACHE_REVALIDATE_SECONDS = 60 * 60;

function isCatalogMetadata(data: unknown): data is CatalogMetadata {
    if (typeof data !== "object" || data === null || Array.isArray(data)) {
        return false;
    }

    if (!("product_count" in data) || !("domains" in data)) {
        return false;
    }

    return typeof data.product_count === "number"
        && Number.isSafeInteger(data.product_count)
        && data.product_count >= 0
        && Array.isArray(data.domains)
        && data.domains.every((domain: unknown) => typeof domain === "string" && domain.length > 0);
}

export async function getCatalogMetadata(): Promise<CatalogMetadata> {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "");
    if (!apiBaseUrl) {
        throw new Error("API base URL is not configured");
    }

    const response = await fetch(`${apiBaseUrl}/metadata`, {
        next: {revalidate: CACHE_REVALIDATE_SECONDS},
    });
    if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
    }

    const data: unknown = await response.json();
    if (!isCatalogMetadata(data)) {
        throw new Error("Unexpected metadata response format");
    }

    return data;
}
