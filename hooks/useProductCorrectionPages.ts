import {useCallback, useEffect, useRef, useState} from "react";
import {useAuth} from "@/hooks/useAuth";

type SourcePageResponse = {
    url: string;
};

export type ProductCorrectionPageState = {
    url: string | null;
    isLoading: boolean;
    error: string | null;
};

const EMPTY_PAGE_STATE: ProductCorrectionPageState = {
    url: null,
    isLoading: false,
    error: null,
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSourcePageResponse(value: unknown): value is SourcePageResponse {
    return isRecord(value) && typeof value.url === "string" && value.url.trim().length > 0;
}

function getSignedPageUrl(value: string): string {
    const url = new URL(value);
    if (url.protocol !== "https:") {
        throw new Error("The page preview URL must use HTTPS");
    }

    return url.href;
}

function getErrorMessage(error: unknown, fallback: string): string {
    return error instanceof Error ? error.message : fallback;
}

async function fetchSignedPageUrl(
    endpoint: "source-crawled-page" | "source-minimized-page",
    productUrl: string,
    accessToken: string | null,
    signal: AbortSignal,
): Promise<string> {
    if (!accessToken) {
        throw new Error("Your session is no longer authenticated. Please sign in again.");
    }

    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
    if (!apiBaseUrl) {
        throw new Error("API base URL is not configured");
    }

    const query = new URLSearchParams({url: productUrl});
    const response = await fetch(`${apiBaseUrl}/products/${endpoint}?${query}`, {
        headers: {
            "Authorization": `Bearer ${accessToken}`,
        },
        cache: "no-store",
        signal,
    });
    if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
    }

    const payload: unknown = await response.json();
    if (!isSourcePageResponse(payload)) {
        throw new Error("Unexpected source page response format");
    }

    return getSignedPageUrl(payload.url);
}

export function useProductCorrectionPages(productUrl: string) {
    const {accessToken} = useAuth();
    const [sourcePage, setSourcePage] = useState(EMPTY_PAGE_STATE);
    const [minimizedPage, setMinimizedPage] = useState(EMPTY_PAGE_STATE);
    const controllerRef = useRef<AbortController | null>(null);

    const cancel = useCallback(() => {
        controllerRef.current?.abort();
        controllerRef.current = null;
    }, []);

    const loadPages = useCallback(() => {
        cancel();
        const controller = new AbortController();
        controllerRef.current = controller;
        setSourcePage({...EMPTY_PAGE_STATE, isLoading: true});
        setMinimizedPage({...EMPTY_PAGE_STATE, isLoading: true});

        const loadSourcePage = async () => {
            try {
                const url = await fetchSignedPageUrl(
                    "source-crawled-page",
                    productUrl,
                    accessToken,
                    controller.signal,
                );
                if (!controller.signal.aborted) {
                    setSourcePage({...EMPTY_PAGE_STATE, url});
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setSourcePage({...EMPTY_PAGE_STATE, error: getErrorMessage(error, "Failed to load source page")});
                }
            }
        };

        const loadMinimizedPage = async () => {
            try {
                const url = await fetchSignedPageUrl(
                    "source-minimized-page",
                    productUrl,
                    accessToken,
                    controller.signal,
                );
                if (!controller.signal.aborted) {
                    setMinimizedPage({...EMPTY_PAGE_STATE, url});
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setMinimizedPage({
                        ...EMPTY_PAGE_STATE,
                        error: getErrorMessage(error, "Failed to load minimized page"),
                    });
                }
            }
        };

        void loadSourcePage();
        void loadMinimizedPage();
    }, [accessToken, cancel, productUrl]);

    useEffect(() => () => controllerRef.current?.abort(), []);

    return {sourcePage, minimizedPage, loadPages, cancel};
}
