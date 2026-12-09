import {useEffect, useState} from "react";
import {CatalogMetadata} from "@/types/CatalogMetadata";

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

export function useCatalogMetadata(): UseCatalogMetadataResult {
    const [metadata, setMetadata] = useState<CatalogMetadata | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isActive = true;

        const fetchMetadata = async () => {
            try {
                const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
                if (!apiBaseUrl) {
                    throw new Error("API base URL is not configured");
                }

                const response = await fetch(`${apiBaseUrl.replace(/\/$/, "")}/metadata`, {
                    cache: "no-store",
                });
                if (!response.ok) {
                    throw new Error(`Request failed with status ${response.status}`);
                }

                const data: unknown = await response.json();
                if (!isCatalogMetadata(data)) {
                    throw new Error("Unexpected metadata response format");
                }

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
    }, []);

    return {metadata, isLoading, error};
}
