import type {Product, ProductGroup} from "@/types/ProductTypes";
import {filterAnomalies} from "@/utils/product-utils";
import {normalizeUrl} from "@/utils/url-utils";

type ProductSearchItemResponse = {
    url: string;
    title: string;
    price: string;
    image_url?: string | null;
    in_stock: boolean | null;
};

type ProductSearchGroupResponse = {
    products: ProductSearchItemResponse[];
};

export type ServerSearchResult = {
    searchResults: ProductGroup[];
    error: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isProductSearchResponse(value: unknown): value is ProductSearchGroupResponse[] {
    return Array.isArray(value) && value.every((group) =>
        isRecord(group)
        && Array.isArray(group.products)
        && group.products.every((product) =>
            isRecord(product)
            && typeof product.url === "string"
            && typeof product.title === "string"
            && typeof product.price === "string"
            && Number.isFinite(Number.parseFloat(product.price))
            && (product.image_url === undefined || product.image_url === null || typeof product.image_url === "string")
            && (product.in_stock === null || typeof product.in_stock === "boolean")
        )
    );
}

function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Failed to load search results";
}

export async function fetchServerSearchResults(searchQuery: string): Promise<ServerSearchResult> {
    try {
        const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.API_BASE_URL;
        if (!apiBaseUrl) {
            throw new Error("API base URL is not configured");
        }

        const baseUrl = apiBaseUrl.replace(/\/+$/, "");
        const response = await fetch(
            `${baseUrl}/products/search-grouped?query=${encodeURIComponent(searchQuery)}`,
            {next: {revalidate: 3600}}
        );

        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }

        const data: unknown = await response.json();
        if (!isProductSearchResponse(data)) {
            throw new Error("Unexpected search response format");
        }

        const searchResults = data.map((group) => {
            const products: Product[] = group.products.map((product) => {
                const normalizedImageUrl = normalizeUrl(product.image_url ?? "");
                const parsedPrice = Number.parseFloat(product.price);

                return {
                    url: product.url,
                    title: product.title,
                    price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
                    imageUrl: normalizedImageUrl || "/assets/no_image_available.jpg",
                    availability: product.in_stock ?? false,
                };
            });
            return filterAnomalies(products);
        }).filter((products) => products.length > 0);

        return {searchResults, error: null};
    } catch (error) {
        return {
            searchResults: [],
            error: getErrorMessage(error),
        };
    }
}
