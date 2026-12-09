"use client";

import {createContext, useCallback, useContext, useEffect, useState, type ReactNode} from "react";

export const FAVOURITES_STORAGE_KEY = "favourites";

type FavouritesContextValue = {
    favourites: string[];
    isReady: boolean;
    isFavourite: (url: string) => boolean;
    addFavourite: (url: string) => void;
    removeFavourite: (url: string) => void;
    toggleFavourite: (url: string) => boolean;
};

const FavouritesContext = createContext<FavouritesContextValue | null>(null);

function parseFavourites(raw: string | null): string[] {
    if (!raw) return [];

    try {
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];

        const seen = new Set<string>();
        return parsed.filter((value): value is string => typeof value === "string" && value.trim().length > 0)
            .filter((url) => {
                if (seen.has(url)) return false;
                seen.add(url);
                return true;
            });
    } catch {
        return [];
    }
}

export function FavouritesProvider({children}: {children: ReactNode}) {
    const [favourites, setFavourites] = useState<string[]>([]);
    const [hasHydrated, setHasHydrated] = useState(false);

    useEffect(() => {
        const hydrate = () => {
            try {
                setFavourites(parseFavourites(window.localStorage.getItem(FAVOURITES_STORAGE_KEY)));
            } catch {
                setFavourites([]);
            }
            setHasHydrated(true);
        };

        const hydrationTask = window.setTimeout(hydrate, 0);

        const handleStorage = (event: StorageEvent) => {
            if (event.key === FAVOURITES_STORAGE_KEY || event.key === null) {
                setFavourites(parseFavourites(event.newValue));
            }
        };

        window.addEventListener("storage", handleStorage);
        return () => {
            window.removeEventListener("storage", handleStorage);
            window.clearTimeout(hydrationTask);
        };
    }, []);

    useEffect(() => {
        if (!hasHydrated) return;
        try {
            window.localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(favourites));
        } catch {
            // Storage may be blocked or unavailable. The in-memory state remains usable.
        }
    }, [favourites, hasHydrated]);

    const isFavourite = useCallback((url: string) => favourites.includes(url), [favourites]);

    const addFavourite = useCallback((url: string) => {
        setFavourites((current) => current.includes(url) ? current : [url, ...current]);
    }, []);

    const removeFavourite = useCallback((url: string) => {
        setFavourites((current) => current.filter((entry) => entry !== url));
    }, []);

    const toggleFavourite = useCallback((url: string) => {
        const isNowFavourite = !favourites.includes(url);
        setFavourites((current) => {
            if (current.includes(url)) return current.filter((entry) => entry !== url);
            return [url, ...current];
        });
        return isNowFavourite;
    }, [favourites]);

    return (
        <FavouritesContext.Provider value={{favourites, isReady: hasHydrated, isFavourite, addFavourite, removeFavourite, toggleFavourite}}>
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
