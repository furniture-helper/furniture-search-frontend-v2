import type {SimilarProductEntry} from "@/types/ProductTypes";
import {getDomainFromUrl, normalizeUrl} from "@/utils/url-utils";

type ProductApiResponse = {
    url: string;
    title: string;
    price: string;
    image_url?: string | null;
    in_stock: boolean | null;
};

type SimilarProductApiEntry = {
    product: ProductApiResponse;
    cosine_similarity_finetuned_768: string;
};

type SimilarProductsApiResponse = SimilarProductApiEntry[] | {
    products: SimilarProductApiEntry[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isProductApiResponse(value: unknown): value is ProductApiResponse {
    if (!isRecord(value)) {
        return false;
    }

    return typeof value.url === "string"
        && typeof value.title === "string"
        && typeof value.price === "string"
        && (value.image_url === undefined || value.image_url === null || typeof value.image_url === "string")
        && (typeof value.in_stock === "boolean" || value.in_stock === null);
}

function isSimilarProductApiEntry(value: unknown): value is SimilarProductApiEntry {
    if (!isRecord(value)) {
        return false;
    }

    return isProductApiResponse(value.product)
        && typeof value.cosine_similarity_finetuned_768 === "string";
}

function isSimilarProductsResponse(value: unknown): value is SimilarProductsApiResponse {
    if (Array.isArray(value)) {
        return value.every(isSimilarProductApiEntry);
    }

    return isRecord(value)
        && Array.isArray(value.products)
        && value.products.every(isSimilarProductApiEntry);
}

function getSimilarProductEntries(data: SimilarProductsApiResponse): SimilarProductApiEntry[] {
    return Array.isArray(data) ? data : data.products;
}

function parseMetric(value: string): number {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
}

function mapApiEntryToSimilarProduct(entry: SimilarProductApiEntry): SimilarProductEntry {
    const normalizedImageUrl = normalizeUrl(entry.product.image_url ?? "");
    const parsedPrice = Number.parseFloat(entry.product.price);
    const cosineSimilarityFinetuned = parseMetric(entry.cosine_similarity_finetuned_768);

    return {
        product: {
            url: entry.product.url,
            title: entry.product.title,
            price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
            imageUrl: normalizedImageUrl || "/assets/no_image_available.jpg",
            availability: entry.product.in_stock ?? false,
        },
        cosine_similarity_finetuned_768: cosineSimilarityFinetuned,
    };
}

function filterDuplicateSimilarProducts(entries: SimilarProductEntry[]): SimilarProductEntry[] {
    const bestMatchByTitleAndDomain = new Map<string, SimilarProductEntry>();

    for (const entry of entries) {
        const title = entry.product.title.trim().toLowerCase();
        const domain = getDomainFromUrl(entry.product.url).trim().toLowerCase();
        const key = JSON.stringify([title, domain]);
        const currentMatch = bestMatchByTitleAndDomain.get(key);

        if (
            !currentMatch
            || (entry.product.availability && !currentMatch.product.availability)
            || (
                entry.product.availability === currentMatch.product.availability
                && entry.product.price < currentMatch.product.price
            )
        ) {
            bestMatchByTitleAndDomain.set(key, entry);
        }
    }

    return Array.from(bestMatchByTitleAndDomain.values());
}

export async function getServerSimilarProducts(
    productUrl: string,
    titleSimilarityThreshold: number,
    cosineSimilarityThreshold: number,
): Promise<SimilarProductEntry[]> {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.API_BASE_URL;
    if (!apiBaseUrl) {
        throw new Error("API base URL is not configured");
    }

    const requestUrl = new URL(`${apiBaseUrl.replace(/\/+$/, "")}/products/similar`);
    requestUrl.searchParams.set("url", productUrl);
    requestUrl.searchParams.set("title_similarity_threshold", String(titleSimilarityThreshold));
    requestUrl.searchParams.set("cosine_similarity_threshold", String(cosineSimilarityThreshold));

    const response = await fetch(requestUrl, {next: {revalidate: 43200}});
    if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
    }

    const data: unknown = await response.json();
    if (!isSimilarProductsResponse(data)) {
        throw new Error("No similar products found.");
    }

    const similarProducts = getSimilarProductEntries(data).map(mapApiEntryToSimilarProduct);
    return filterDuplicateSimilarProducts(similarProducts);
}
