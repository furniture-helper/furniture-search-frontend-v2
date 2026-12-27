"use client";

import Link from "next/link";
import {StarIcon} from "lucide-react";
import FavouriteProductCard from "@/components/elements/FavouriteProductCard";
import {Button} from "@/components/ui/button";
import {useFavourites} from "@/hooks/useFavourites";
import {useAuth} from "@/hooks/useAuth";
import {type DigestPreference, useDigestPreference} from "@/hooks/useDigestPreference";
import LoginLink from "@/components/ui/login-link";
import Spinner from "@/components/ui/spinner";
import DigestNotificationTooltip from "@/components/elements/DigestNotificationTooltip";

const DIGEST_PREFERENCE_LABELS: Record<DigestPreference, string> = {
    daily: "You'll receive a digest email every day.",
    weekly: "You'll receive a digest email every week.",
    monthly: "You'll receive a digest email every month.",
    none: "Digest emails are currently turned off.",
};

export default function FavouritesPageContent({authFrontendUri}: { authFrontendUri: string }) {
    const {favourites, isReady, isLoading, error, refreshFavourites} = useFavourites();
    const {status: authStatus} = useAuth();
    const {
        preference: digestPreference,
        isLoading: isDigestPreferenceLoading,
        error: digestPreferenceError,
        refreshPreference,
    } = useDigestPreference();

    return (
        <div className="mx-auto w-full max-w-6xl p-5">
            <div className="mb-5 flex items-center gap-2 border-b border-foreground/10 pb-4">
                <StarIcon className="text-accent" aria-hidden="true"/>
                <h1 className="font-serif text-2xl">Favourites</h1>
                {favourites.length > 0 && (
                    <span className="text-sm text-foreground/50">({favourites.length})</span>
                )}
            </div>

            {authStatus === "unauthenticated" && (
                <div
                    className="mb-5 flex flex-wrap items-center justify-between gap-4 border border-accent/20 bg-accent/5 p-4 text-sm">
                    <p className="max-w-3xl leading-relaxed">
                        You can enable price drop and daily/weekly/monthly digest notifications to receive updates about
                        your favourite products. To manage your preferences, please log in.
                    </p>
                    <LoginLink
                        authFrontendUri={authFrontendUri}
                        className="h-9 rounded-none border-accent/30 bg-background text-accent hover:bg-accent/5"
                    >
                        Log in
                    </LoginLink>
                </div>
            )}

            {authStatus === "authenticated" && digestPreference && digestPreference !== "none" && (
                <div
                    className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-accent/20 bg-accent/5 p-4 text-sm">
                    <div className="flex items-center gap-0">
                        <p className="font-medium text-accent">{DIGEST_PREFERENCE_LABELS[digestPreference]}</p>
                        <DigestNotificationTooltip/>
                    </div>
                    <Link
                        href="/notifications/preferences"
                        className="font-medium text-accent underline underline-offset-4 hover:text-accent/80"
                    >
                        Manage preferences
                    </Link>
                </div>
            )}

            {authStatus === "authenticated" && digestPreferenceError && (
                <div
                    className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                    <p role="alert">{digestPreferenceError}</p>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => void refreshPreference()}
                        disabled={isDigestPreferenceLoading}
                        className="cursor-pointer rounded-none"
                    >
                        {isDigestPreferenceLoading ? "Retrying..." : "Retry"}
                    </Button>
                </div>
            )}

            {authStatus === "authenticated" && digestPreference === "none" && (
                <div
                    className="mb-5 border border-amber-500/30 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
                    You are not receiving any digest emails. To receive updates about your favourite products, please
                    enable digest emails in your{" "}
                    <Link
                        href="/notifications/preferences"
                        className="font-medium underline underline-offset-4 hover:text-amber-800"
                    >
                        notification preferences
                    </Link>
                    .
                </div>
            )}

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
