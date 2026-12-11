"use client";

import {StarIcon} from "lucide-react";
import Link from "next/link";
import {useFavourites} from "@/hooks/useFavourites";

export default function FavouritesHeaderButton() {
    const {favourites} = useFavourites();

    return (
        <Link
            href="/favourites"
            aria-label={`Favourites${favourites.length ? `, ${favourites.length} saved` : ""}`}
            className="relative flex size-9 items-center justify-center rounded-sm text-accent transition-colors hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
            <StarIcon size={22} className="text-accent" fill="none" strokeWidth={2} aria-hidden="true" />
            {favourites.length > 0 && (
                <span
                    className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-5 text-accent-foreground"
                    aria-hidden="true"
                >
                    {favourites.length > 99 ? "99+" : favourites.length}
                </span>
            )}
        </Link>
    );
}
