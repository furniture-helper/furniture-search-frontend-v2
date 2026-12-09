import {useEffect, useState} from "react";
import {CatalogMetadata} from "@/types/CatalogMetadata";

const CACHE_TTL_MS = 60 * 60 * 1000;
const STORAGE_KEY_PREFIX = "catalog-metadata:";

type CachedMetadata = {
    metadata: CatalogMetadata;
    expiresAt: number;
};

const metadataCache = new Map<string, CachedMetadata>();
const metadataRequests = new Map<string, Promise<CatalogMetadata>>();

export type UseCatalogMetadataResult = {
    metadata: CatalogMetadata | null;
    isLoading: boolean;
    error: string | null;
};

function isCatalogMetadata(data: unknown): data is CatalogMetadata {
    if (typeof data !== "object" || data === null || Array.isArray(data)) {
        return false;
    }

    const metadata = data as Record<string, unknown>;
    return typeof metadata.product_count === "number"
        && Number.isSafeInteger(metadata.product_count)
        && metadata.product_count >= 0
        && Array.isArray(metadata.domains)
        && metadata.domains.every((domain) => typeof domain === "string" && domain.length > 0);
}

function getCachedMetadata(url: string): CatalogMetadata | null {
    const cached = metadataCache.get(url);
    if (!cached) {
        return null;
    }

    if (cached.expiresAt <= Date.now()) {
        metadataCache.delete(url);
        return null;
    }

    return cached.metadata;
}

function getPersistedMetadata(url: string): CachedMetadata | null {
    try {
        const serialized = window.localStorage.getItem(`${STORAGE_KEY_PREFIX}${url}`);
        if (!serialized) {
            return null;
        }

        let value: unknown;
        try {
            value = JSON.parse(serialized);
        } catch {
            window.localStorage.removeItem(`${STORAGE_KEY_PREFIX}${url}`);
            return null;
        }

        if (
            typeof value !== "object"
            || value === null
            || !("metadata" in value)
            || !("expiresAt" in value)
            || !isCatalogMetadata(value.metadata)
            || typeof value.expiresAt !== "number"
            || !Number.isFinite(value.expiresAt)
        ) {
            window.localStorage.removeItem(`${STORAGE_KEY_PREFIX}${url}`);
            return null;
        }

        if (value.expiresAt <= Date.now()) {
            window.localStorage.removeItem(`${STORAGE_KEY_PREFIX}${url}`);
            return null;
        }

        return {metadata: value.metadata, expiresAt: value.expiresAt};
    } catch (err) {
        console.warn("Unable to read cached catalog metadata from localStorage", err);
        return null;
    }
}

function getCatalogMetadata(url: string): Promise<CatalogMetadata> {
    const cached = getCachedMetadata(url);
    if (cached) {
        return Promise.resolve(cached);
    }

    const persisted = getPersistedMetadata(url);
    if (persisted) {
        metadataCache.set(url, persisted);
        return Promise.resolve(persisted.metadata);
    }

    const existingRequest = metadataRequests.get(url);
    if (existingRequest) {
        return existingRequest;
    }

    const request = (async () => {
        const response = await fetch(url, {cache: "no-store"});
        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }

        const data: unknown = await response.json();
        if (!isCatalogMetadata(data)) {
            throw new Error("Unexpected metadata response format");
        }

        const cachedMetadata = {metadata: data, expiresAt: Date.now() + CACHE_TTL_MS};
        metadataCache.set(url, cachedMetadata);
        try {
            window.localStorage.setItem(`${STORAGE_KEY_PREFIX}${url}`, JSON.stringify(cachedMetadata));
        } catch (err) {
            console.warn("Unable to save catalog metadata to localStorage", err);
        }
        return data;
    })().finally(() => {
        metadataRequests.delete(url);
    });

    metadataRequests.set(url, request);
    return request;
}

export function useCatalogMetadata(): UseCatalogMetadataResult {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "");
    const metadataUrl = apiBaseUrl ? `${apiBaseUrl}/metadata` : null;
    const [metadata, setMetadata] = useState<CatalogMetadata | null>(
        () => metadataUrl ? getCachedMetadata(metadataUrl) : null,
    );
    const [isLoading, setIsLoading] = useState(
        () => metadataUrl ? getCachedMetadata(metadataUrl) === null : true,
    );
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isActive = true;

        const fetchMetadata = async () => {
            try {
                if (!metadataUrl) {
                    throw new Error("API base URL is not configured");
                }

                const data = await getCatalogMetadata(metadataUrl);
                if (isActive) {
                    setMetadata(data);
                }
            } catch (err) {
                if (isActive) {
                    setError(err instanceof Error ? err.message : "Failed to load catalog statistics");
                }
            } finally {
                if (isActive) {
                    setIsLoading(false);
                }
            }
        };

        void fetchMetadata();

        return () => {
            isActive = false;
        };
    }, [metadataUrl]);

    return {metadata, isLoading, error};
}
