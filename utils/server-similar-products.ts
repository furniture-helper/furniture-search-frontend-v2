import type {SimilarProductEntry} from "@/types/ProductTypes";
import {normalizeUrl} from "@/utils/url-utils";

type ProductApiResponse = {
    url: string;
    title: string;
    price: string;
    image_url?: string | null;
    in_stock: boolean | null;
};

type SimilarProductApiEntry = {
    product: ProductApiResponse;
    title_similarity: string | number;
    cosine_similarity?: string | number | null;
    combined_similarity: string | number;
    cosine_similarity_finetuned_768: string | number;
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
        && (typeof value.title_similarity === "number" || typeof value.title_similarity === "string")
        && (
            value.cosine_similarity === undefined
            || value.cosine_similarity === null
            || typeof value.cosine_similarity === "number"
            || typeof value.cosine_similarity === "string"
        )
        && (typeof value.combined_similarity === "number" || typeof value.combined_similarity === "string")
        && (
            typeof value.cosine_similarity_finetuned_768 === "number"
            || typeof value.cosine_similarity_finetuned_768 === "string"
        );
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

function parseMetric(value: string | number | null | undefined): number {
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : 0;
    }

    if (typeof value === "string") {
        const parsed = Number.parseFloat(value);
        return Number.isFinite(parsed) ? parsed : 0;
    }

    return 0;
}

function parseMetricOrNull(value: string | number | null | undefined): number | null {
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : null;
    }

    if (typeof value === "string") {
        const parsed = Number.parseFloat(value);
        return Number.isFinite(parsed) ? parsed : null;
    }

    return null;
}

function mapApiEntryToSimilarProduct(entry: SimilarProductApiEntry): SimilarProductEntry {
    const normalizedImageUrl = normalizeUrl(entry.product.image_url ?? "");
    const parsedPrice = Number.parseFloat(entry.product.price);
    const cosineSimilarityFinetuned = parseMetric(entry.cosine_similarity_finetuned_768);
    const cosineSimilarity = parseMetricOrNull(entry.cosine_similarity);

    return {
        product: {
            url: entry.product.url,
            title: entry.product.title,
            price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
            imageUrl: normalizedImageUrl || "/assets/no_image_available.jpg",
            availability: entry.product.in_stock ?? false,
        },
        title_similarity: parseMetric(entry.title_similarity),
        cosine_similarity: cosineSimilarity ?? cosineSimilarityFinetuned,
        combined_similarity: parseMetric(entry.combined_similarity),
        cosine_similarity_finetuned_768: cosineSimilarityFinetuned,
    };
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

    const response = await fetch(requestUrl, {cache: "no-store"});
    if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
    }

    const data: unknown = await response.json();
    if (!isSimilarProductsResponse(data)) {
        throw new Error("No similar products found.");
    }

    return getSimilarProductEntries(data).map(mapApiEntryToSimilarProduct);
}
