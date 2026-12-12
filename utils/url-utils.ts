import {sanitizeTextForUrl} from "@/utils/text-utils";

export function normalizeUrl(url: string): string {
    const trimmedUrl = url.trim();

    if (!trimmedUrl) {
        return trimmedUrl;
    }

    if (trimmedUrl.startsWith("//")) {
        return `https:${trimmedUrl}`;
    }

    if (trimmedUrl.startsWith("www.")) {
        return `https://${trimmedUrl}`;
    }

    if (trimmedUrl.startsWith("https://") || trimmedUrl.startsWith("http://") || trimmedUrl.startsWith("/")) {
        return trimmedUrl;
    }

    return "";
}

export function normalizeProductUrlInput(value: string): string | null {
    const trimmedValue = value.trim();
    if (!trimmedValue) {
        return null;
    }

    const hasHttpScheme = /^https?:\/\//i.test(trimmedValue);
    const withoutScheme = trimmedValue.replace(/^(?:https?:)?\/\//i, "");
    const hostname = withoutScheme.split(/[/?#]/, 1)[0].replace(/:\d+$/, "");
    const isDomain = hostname.includes(".") && !hostname.startsWith(".");
    if (!hasHttpScheme && !trimmedValue.startsWith("//") && !isDomain) {
        return null;
    }

    try {
        const normalizedUrl = new URL(hasHttpScheme ? trimmedValue : `https://${withoutScheme}`);
        return normalizedUrl.protocol === "http:" || normalizedUrl.protocol === "https:"
            ? normalizedUrl.href
            : null;
    } catch {
        return null;
    }
}

export function getProductPagePath(title: string, productUrl: string): string {
    return `/product/${sanitizeTextForUrl(title)}?url=${encodeURIComponent(productUrl)}`;
}

export function getDomainFromUrl(url: string): string {
    try {
        const parsedUrl = new URL(url);
        return parsedUrl.hostname.replace(/^www\./i, "");
    } catch (error) {
        console.error("Invalid URL:", url, error);
        return "";
    }
}