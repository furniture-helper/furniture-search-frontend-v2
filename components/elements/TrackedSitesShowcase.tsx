"use client";

import TrackedCatalogSummary from "@/components/elements/TrackedCatalogSummary";
import TrackedSitesCarousel from "@/components/elements/TrackedSitesCarousel";
import {useCatalogMetadata} from "@/hooks/useCatalogMetadata";

export default function TrackedSitesShowcase() {
    const catalogMetadata = useCatalogMetadata();

    return (
        <>
            <div className="flex justify-center px-5 pb-4">
                <TrackedCatalogSummary {...catalogMetadata}/>
            </div>
            <TrackedSitesCarousel domains={catalogMetadata.metadata?.domains ?? []}/>
        </>
    );
}
