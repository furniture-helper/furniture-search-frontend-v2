"use client";

import {createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState} from "react";
import Link from "next/link";
import {useAuth} from "@/hooks/useAuth";
import {useDialog} from "@/components/ui/dialog-provider";
import {useToast} from "@/components/ui/toast";
import {buttonVariants} from "@/components/ui/button";

export const FAVOURITES_STORAGE_KEY = "favourites";
const LOCAL_FAVOURITES_LIMIT = 10;

type ApiFavourite = {
    product_url: string;
    price_when_added: string;
    created_at: string;
};

type FavouriteActionResult = "added" | "removed" | "failed";

type FavouritesContextValue = {
    favourites: string[];
    isReady: boolean;
    isLoading: boolean;
    error: string | null;
    isFavourite: (url: string) => boolean;
    addFavourite: (url: string) => Promise<boolean>;
    removeFavourite: (url: string) => Promise<boolean>;
    toggleFavourite: (url: string) => Promise<FavouriteActionResult>;
    refreshFavourites: () => Promise<void>;
};

const FavouritesContext = createContext<FavouritesContextValue | null>(null);

function parseFavourites(raw: string | null): string[] {
    if (!raw) return [];

    try {
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];

        const seen = new Set<string>();
        return parsed
            .filter((value): value is string => typeof value === "string" && value.trim().length > 0)
            .filter((url) => {
                if (seen.has(url)) return false;
                seen.add(url);
                return true;
            });
    } catch {
        return [];
    }
}

function validateApiFavourites(value: unknown): string[] {
    if (!Array.isArray(value)) {
        throw new Error("Favourites request returned an invalid response.");
    }

    const seen = new Set<string>();
    const urls: string[] = [];
    for (const favourite of value) {
        if (
            typeof favourite !== "object"
            || favourite === null
            || Array.isArray(favourite)
            || !("product_url" in favourite)
            || typeof favourite.product_url !== "string"
            || !favourite.product_url.trim()
            || !("price_when_added" in favourite)
            || typeof favourite.price_when_added !== "string"
            || !("created_at" in favourite)
            || typeof favourite.created_at !== "string"
            || Number.isNaN(Date.parse(favourite.created_at))
        ) {
            throw new Error("Favourites request returned an invalid response.");
        }

        const apiFavourite: ApiFavourite = {
            product_url: favourite.product_url,
            price_when_added: favourite.price_when_added,
            created_at: favourite.created_at,
        };
        if (!seen.has(apiFavourite.product_url)) {
            seen.add(apiFavourite.product_url);
            urls.push(apiFavourite.product_url);
        }
    }

    return urls;
}

function getApiBaseUrl(): string {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
    if (!apiBaseUrl) {
        throw new Error("API base URL is not configured.");
    }
    return apiBaseUrl;
}

async function fetchApiFavourites(accessToken: string, signal?: AbortSignal): Promise<string[]> {
    const response = await fetch(`${getApiBaseUrl()}/favourites`, {
        headers: {
            "Authorization": `Bearer ${accessToken}`,
        },
        cache: "no-store",
        signal,
    });
    if (!response.ok) {
        throw new Error(`Favourites request failed with status ${response.status}.`);
    }

    const payload: unknown = await response.json();
    return validateApiFavourites(payload);
}

async function postFavourite(accessToken: string, url: string): Promise<Response> {
    return fetch(`${getApiBaseUrl()}/favourites`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        },
        body: JSON.stringify({product_url: url}),
    });
}

export function FavouritesProvider({children}: { children: ReactNode }) {
    const {status: authStatus, accessToken} = useAuth();
    const {showDialog, closeDialog} = useDialog();
    const {showToast} = useToast();
    const [favourites, setFavourites] = useState<string[]>([]);
    const favouritesRef = useRef<string[]>([]);
    const [favouritesSource, setFavouritesSource] = useState<"local" | "api" | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const currentSource = authStatus === "loading"
        ? null
        : authStatus === "authenticated" ? "api" : "local";
    const isReady = currentSource !== null && favouritesSource === currentSource;
    const isLoading = currentSource === "api" && (!isReady || isRefreshing);
    const visibleFavourites = useMemo(() => isReady ? favourites : [], [favourites, isReady]);

    const setFavouriteUrls = useCallback((next: string[] | ((current: string[]) => string[])) => {
        const resolved = typeof next === "function" ? next(favouritesRef.current) : next;
        favouritesRef.current = resolved;
        setFavourites(resolved);
    }, []);

    const showMaximumFavouritesDialog = useCallback(() => {
        showDialog({
            title: "Maximum favourites reached",
            description: (
                <>
                    You have reached the maximum number of favourites. Remove one to add a new one.
                    <span className="mt-3 block">
                        <Link
                            href="/favourites"
                            onClick={closeDialog}
                            className={buttonVariants({
                                variant: "outline",
                                className: "h-9 rounded-none !border-border bg-foreground-accent text-foreground hover:bg-foreground/10",
                            })}
                        >
                            Go to favourites
                        </Link>
                    </span>
                </>
            ),
            variant: "error",
            actionLabel: "Close",
        });
    }, [closeDialog, showDialog]);

    const refreshFavourites = useCallback(async () => {
        if (authStatus !== "authenticated" || !accessToken) return;

        setIsRefreshing(true);
        setError(null);
        try {
            setFavouriteUrls(await fetchApiFavourites(accessToken));
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Unable to load favourites.");
        } finally {
            setIsRefreshing(false);
        }
    }, [accessToken, authStatus, setFavouriteUrls]);

    useEffect(() => {
        if (authStatus === "loading") return;

        if (authStatus !== "authenticated" || !accessToken) {
            const hydrationTask = window.setTimeout(() => {
                let localFavourites: string[] = [];
                try {
                    localFavourites = parseFavourites(window.localStorage.getItem(FAVOURITES_STORAGE_KEY))
                        .slice(0, LOCAL_FAVOURITES_LIMIT);
                } catch {
                    localFavourites = [];
                }
                setFavouriteUrls(localFavourites);
                setFavouritesSource("local");
                setError(null);
            }, 0);

            return () => window.clearTimeout(hydrationTask);
        }

        const controller = new AbortController();
        let isActive = true;

        void fetchApiFavourites(accessToken, controller.signal)
            .then((urls) => {
                if (isActive) {
                    setFavouriteUrls(urls);
                    setFavouritesSource("api");
                    setError(null);
                }
            })
            .catch((cause: unknown) => {
                if (isActive && !controller.signal.aborted) {
                    setFavouriteUrls([]);
                    setError(cause instanceof Error ? cause.message : "Unable to load favourites.");
                    setFavouritesSource("api");
                }
            });

        const migrateLocalFavourites = async () => {
            let localFavourites: string[] = [];
            try {
                localFavourites = parseFavourites(window.localStorage.getItem(FAVOURITES_STORAGE_KEY));
            } catch {
                // Continue with API favourites if local storage is unavailable.
            }

            try {
                await Promise.all(localFavourites.map(async (url) => {
                    try {
                        await postFavourite(accessToken, url);
                    } catch {
                        // Legacy migration is best-effort; the API list remains authoritative.
                    }
                }));
            } finally {
                try {
                    window.localStorage.removeItem(FAVOURITES_STORAGE_KEY);
                } catch {
                    // Storage may be blocked or unavailable.
                }
            }

            if (localFavourites.length === 0) return;
            if (!isActive || controller.signal.aborted) return;
            try {
                const urls = await fetchApiFavourites(accessToken, controller.signal);
                if (isActive) {
                    setFavouriteUrls(urls);
                    setFavouritesSource("api");
                    setError(null);
                }
            } catch {
                // The initial API request reports load errors; this follow-up only refreshes migrated items.
            }
        };

        void migrateLocalFavourites();

        return () => {
            isActive = false;
            controller.abort();
        };
    }, [accessToken, authStatus, setFavouriteUrls]);

    useEffect(() => {
        if (!isReady || authStatus === "loading" || authStatus === "authenticated") return;

        try {
            window.localStorage.setItem(
                FAVOURITES_STORAGE_KEY,
                JSON.stringify(favourites.slice(0, LOCAL_FAVOURITES_LIMIT)),
            );
        } catch {
            // Storage may be blocked or unavailable. The in-memory state remains usable.
        }
    }, [authStatus, favourites, isReady]);

    useEffect(() => {
        const handleStorage = (event: StorageEvent) => {
            if (
                authStatus !== "authenticated"
                && (event.key === FAVOURITES_STORAGE_KEY || event.key === null)
            ) {
                let raw = event.newValue;
                if (event.key === null) {
                    try {
                        raw = window.localStorage.getItem(FAVOURITES_STORAGE_KEY);
                    } catch {
                        raw = null;
                    }
                }
                setFavouriteUrls(parseFavourites(raw).slice(0, LOCAL_FAVOURITES_LIMIT));
                setFavouritesSource("local");
            }
        };

        window.addEventListener("storage", handleStorage);
        return () => window.removeEventListener("storage", handleStorage);
    }, [authStatus, setFavouriteUrls]);

    const isFavourite = useCallback((url: string) => visibleFavourites.includes(url), [visibleFavourites]);

    const addFavourite = useCallback(async (url: string) => {
        if (!isReady) return false;
        if (favouritesRef.current.includes(url)) return true;

        if (authStatus !== "authenticated" || !accessToken) {
            if (favouritesRef.current.length >= LOCAL_FAVOURITES_LIMIT) {
                showMaximumFavouritesDialog();
                return false;
            }
            setFavouriteUrls([url, ...favouritesRef.current]);
            return true;
        }

        try {
            const response = await postFavourite(accessToken, url);
            if (response.status === 409) {
                showMaximumFavouritesDialog();
                return false;
            }
            if (!response.ok) {
                throw new Error(`Adding favourite failed with status ${response.status}.`);
            }
            setFavouriteUrls((current) => current.includes(url) ? current : [url, ...current]);
            return true;
        } catch (cause) {
            showToast(cause instanceof Error ? cause.message : "Unable to add favourite.", "error");
            return false;
        }
    }, [accessToken, authStatus, isReady, setFavouriteUrls, showMaximumFavouritesDialog, showToast]);

    const removeFavourite = useCallback(async (url: string) => {
        if (!isReady) return false;
        if (authStatus !== "authenticated" || !accessToken) {
            setFavouriteUrls((current) => current.filter((entry) => entry !== url));
            return true;
        }

        try {
            const response = await fetch(`${getApiBaseUrl()}/favourites`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}`,
                },
                body: JSON.stringify({product_url: url}),
            });
            if (!response.ok) {
                throw new Error(`Removing favourite failed with status ${response.status}.`);
            }
            setFavouriteUrls((current) => current.filter((entry) => entry !== url));
            return true;
        } catch (cause) {
            showToast(cause instanceof Error ? cause.message : "Unable to remove favourite.", "error");
            return false;
        }
    }, [accessToken, authStatus, isReady, setFavouriteUrls, showToast]);

    const toggleFavourite = useCallback(async (url: string): Promise<FavouriteActionResult> => {
        if (favouritesRef.current.includes(url)) {
            return await removeFavourite(url) ? "removed" : "failed";
        }
        return await addFavourite(url) ? "added" : "failed";
    }, [addFavourite, removeFavourite]);

    return (
        <FavouritesContext.Provider value={{
            favourites: visibleFavourites,
            isReady,
            isLoading,
            error,
            isFavourite,
            addFavourite,
            removeFavourite,
            toggleFavourite,
            refreshFavourites,
        }}>
            {children}
        </FavouritesContext.Provider>
    );
}

export function useFavourites() {
    const context = useContext(FavouritesContext);
    if (!context) {
        throw new Error("useFavourites must be used within a FavouritesProvider");
    }
    return context;
}
