import TrackedCatalogSummary from "@/components/elements/TrackedCatalogSummary";
import TrackedSitesCarousel from "@/components/elements/TrackedSitesCarousel";
import {getCatalogMetadata} from "@/utils/server-catalog-metadata";

export default async function TrackedSitesShowcase() {
    let metadata;
    try {
        metadata = await getCatalogMetadata();
    } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to load catalog statistics";
        return (
            <p role="alert" className="px-5 pb-4 text-center text-sm text-foreground/50">
                Catalog statistics are unavailable: {message}
            </p>
        );
    }

    return (
        <>
            <div className="flex justify-center px-5 pb-4">
                <TrackedCatalogSummary metadata={metadata}/>
            </div>
            <TrackedSitesCarousel domains={metadata.domains}/>
        </>
    );
}
