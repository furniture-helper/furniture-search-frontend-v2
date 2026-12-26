export type PriceDrop = {
    url: string;
    old_price: number;
    new_price: number;
    title: string;
    image_url?: string | null;
};

export type PriceDropType = "relative" | "absolute";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function isHttpUrl(value: string): boolean {
    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

function isImageSource(value: string): boolean {
    if (isHttpUrl(value)) {
        return true;
    }

    if (value.startsWith("//")) {
        return isHttpUrl(`https:${value}`);
    }

    try {
        return value.startsWith("/") &&
            new URL(value, "https://local-image.invalid").origin === "https://local-image.invalid";
    } catch {
        return false;
    }
}

function isPriceDrop(value: unknown): value is PriceDrop {
    return isRecord(value) &&
        typeof value.url === "string" &&
        isHttpUrl(value.url) &&
        typeof value.old_price === "number" &&
        Number.isFinite(value.old_price) &&
        value.old_price > 0 &&
        typeof value.new_price === "number" &&
        Number.isFinite(value.new_price) &&
        value.new_price >= 0 &&
        value.new_price < value.old_price &&
        typeof value.title === "string" &&
        (value.image_url === undefined ||
            value.image_url === null ||
            (typeof value.image_url === "string" && isImageSource(value.image_url)));
}

function isPriceDropsResponse(value: unknown): value is PriceDrop[] {
    return Array.isArray(value) && value.every(isPriceDrop);
}

async function fetchPriceDrops(endpoint: PriceDropType): Promise<PriceDrop[]> {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
    if (!apiBaseUrl) {
        throw new Error("API base URL is not configured");
    }

    const response = await fetch(`${apiBaseUrl}/price-drops/${endpoint}`, {
        next: {revalidate: 3600},
    });
    if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
    }

    const data: unknown = await response.json();
    if (!isPriceDropsResponse(data)) {
        throw new Error(`Unexpected ${endpoint} price drops response format`);
    }

    return data;
}

export function fetchRelativePriceDrops(): Promise<PriceDrop[]> {
    return fetchPriceDrops("relative");
}

export function fetchAbsolutePriceDrops(): Promise<PriceDrop[]> {
    return fetchPriceDrops("absolute");
}
