"use client";

import Link from "next/link";
import {StarIcon} from "lucide-react";
import FavouriteProductCard from "@/components/elements/FavouriteProductCard";
import {Button} from "@/components/ui/button";
import {useFavourites} from "@/hooks/useFavourites";
import Spinner from "@/components/ui/spinner";

export default function FavouritesPageContent() {
    const {favourites, isReady, isLoading, error, refreshFavourites} = useFavourites();

    return (
        <div className="mx-auto w-full max-w-6xl p-5">
            <div className="mb-5 flex items-center gap-2 border-b border-foreground/10 pb-4">
                <StarIcon className="text-accent" aria-hidden="true"/>
                <h1 className="font-serif text-2xl">Favourites</h1>
                {favourites.length > 0 && (
                    <span className="text-sm text-foreground/50">({favourites.length})</span>
                )}
            </div>

            {!isReady || (isLoading && favourites.length === 0) ? (
                <Spinner label="Loading favourites" className="min-h-[60vh]"/>
            ) : error && favourites.length === 0 ? (
                <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                    <p role="alert" className="max-w-md text-sm text-destructive">{error}</p>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => void refreshFavourites()}
                        disabled={isLoading}
                        className="mt-5 cursor-pointer rounded-none"
                    >
                        {isLoading ? "Retrying..." : "Retry"}
                    </Button>
                </div>
            ) : favourites.length === 0 ? (
                <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                    <StarIcon size={48} className="mb-4 text-accent" fill="none" aria-hidden="true"/>
                    <h2 className="font-serif text-xl">No favourites yet</h2>
                    <p className="mt-2 max-w-md text-sm text-foreground/60">
                        Open a product and use the star button to save it here for later.
                    </p>
                    <Button
                        nativeButton={false}
                        role="link"
                        render={<Link href="/"/>}
                        className="mt-5 cursor-pointer rounded-none bg-accent hover:bg-accent/80"
                    >
                        Browse products
                    </Button>
                </div>
            ) : (
                <div>
                    {error && (
                        <div
                            className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                            <p role="alert">{error}</p>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => void refreshFavourites()}
                                disabled={isLoading}
                                className="cursor-pointer rounded-none"
                            >
                                {isLoading ? "Retrying..." : "Retry"}
                            </Button>
                        </div>
                    )}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {favourites.map((url) => (
                            <FavouriteProductCard key={url} url={url}/>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
