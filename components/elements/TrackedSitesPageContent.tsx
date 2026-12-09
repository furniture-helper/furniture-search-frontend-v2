"use client";

import {useMemo} from "react";
import TrackedSiteLogo from "@/components/elements/TrackedSiteLogo";
import {useCatalogMetadata} from "@/hooks/useCatalogMetadata";
import Spinner from "@/components/ui/spinner";

export default function TrackedSitesPageContent() {
    const {metadata, isLoading, error} = useCatalogMetadata();
    const domains = useMemo(
        () => [...(metadata?.domains ?? [])].sort((first, second) => first.localeCompare(second)),
        [metadata?.domains],
    );

    return (
        <section className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:py-14">
            <h1 className="text-3xl font-semibold">Tracked sites</h1>

            {isLoading ? (
                <Spinner label="Loading tracked sites" className="mt-4" />
            ) : error ? (
                <p role="alert" className="mt-4 text-sm text-foreground/60">
                    Tracked sites are unavailable: {error}
                </p>
            ) : metadata ? (
                <>
                    <p className="mt-3 text-sm text-foreground/60" aria-live="polite">
                        Tracking <span className="font-semibold text-accent">
                            {new Intl.NumberFormat("en").format(metadata.domains.length)}
                        </span>{" "}
                        {metadata.domains.length === 1 ? "site" : "sites"}
                    </p>

                    {domains.length > 0 ? (
                        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                            {domains.map((domain) => (
                                <li
                                    key={domain}
                                    className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-md border border-border p-4"
                                >
                                    <TrackedSiteLogo domain={domain}/>
                                    <span className="max-w-full truncate text-center text-xs text-foreground/70">
                                        {domain}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-8 text-sm text-foreground/60">No tracked sites available.</p>
                    )}
                </>
            ) : null}
        </section>
    );
}
