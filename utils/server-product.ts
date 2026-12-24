import {cache} from "react";
import type {Metadata} from "next";
import type {Product} from "@/types/ProductTypes";
import {normalizeUrl} from "@/utils/url-utils";

type ProductApiResponse = {
    url: string;
    title: string;
    price: string;
    image_url?: string | null;
    in_stock: boolean | null;
};

type ProductStructuredData = {
    imageUrl: string | null;
    availability: boolean | null;
};

export type ServerProductResult = {
    product: Product | null;
    isLoading: false;
    error: string | null;
    notFound: boolean;
    structuredData: ProductStructuredData | null;
};

export const getServerProduct = cache(fetchServerProduct);

export function getProductMetadata(
    result: ServerProductResult,
    titleOverride?: string,
): Metadata {
    if (!result.product) {
        return {};
    }

    const title = titleOverride ?? `${result.product.title} in Sri Lanka`;
    const description = `Compare prices and track price history for ${result.product.title} in Sri Lanka.`;

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            type: "website",
            ...(result.structuredData?.imageUrl
                ? {images: [{url: result.structuredData.imageUrl, alt: result.product.title}]}
                : {}),
        },
    };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isProductApiResponse(value: unknown): value is ProductApiResponse {
    if (!isRecord(value)) {
        return false;
    }

    return typeof value.url === "string"
        && typeof value.title === "string"
        && value.title.trim().length > 0
        && typeof value.price === "string"
        && value.price.trim().length > 0
        && Number.isFinite(Number(value.price))
        && Number(value.price) >= 0
        && (value.image_url === undefined || value.image_url === null || typeof value.image_url === "string")
        && (value.in_stock === null || typeof value.in_stock === "boolean");
}

function isHttpUrl(value: string): boolean {
    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

function getImageUrl(imageUrl: string | null | undefined): string | null {
    const normalizedUrl = normalizeUrl(imageUrl ?? "");
    return isHttpUrl(normalizedUrl) ? normalizedUrl : null;
}

function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Failed to load product";
}

export async function fetchServerProduct(
    endpoint: "products" | "products/random",
    productUrl?: string,
): Promise<ServerProductResult> {
    if (endpoint === "products" && !productUrl) {
        return {product: null, isLoading: false, error: null, notFound: true, structuredData: null};
    }

    try {
        const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.API_BASE_URL;
        if (!apiBaseUrl) {
            throw new Error("API base URL is not configured");
        }

        const baseUrl = apiBaseUrl.replace(/\/+$/, "");
        const requestUrl = endpoint === "products"
            ? `${baseUrl}/products?url=${encodeURIComponent(productUrl ?? "")}`
            : `${baseUrl}/products/random`;
        const response = await fetch(
            requestUrl,
            endpoint === "products" ? {next: {revalidate: 43200}} : {cache: "no-store"},
        );

        if (endpoint === "products" && response.status === 404) {
            return {product: null, isLoading: false, error: null, notFound: true, structuredData: null};
        }

        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }

        const data: unknown = await response.json();
        if (endpoint === "products" && data === null) {
            return {product: null, isLoading: false, error: null, notFound: true, structuredData: null};
        }

        if (!isProductApiResponse(data)) {
            throw new Error("Unexpected product response format");
        }

        if (!isHttpUrl(data.url) || !data.title.trim()) {
            throw new Error("Product response contains invalid product details");
        }

        const productPageUrl = new URL(data.url);
        const numericPrice = Number(data.price);
        const product: Product = {
            url: productPageUrl.href,
            title: data.title,
            price: numericPrice,
            imageUrl: getImageUrl(data.image_url) ?? "/assets/no_image_available.jpg",
            availability: data.in_stock ?? false,
        };

        return {
            product,
            isLoading: false,
            error: null,
            notFound: false,
            structuredData: {
                imageUrl: getImageUrl(data.image_url),
                availability: data.in_stock,
            },
        };
    } catch (error) {
        return {
            product: null,
            isLoading: false,
            error: getErrorMessage(error),
            notFound: false,
            structuredData: null,
        };
    }
}
