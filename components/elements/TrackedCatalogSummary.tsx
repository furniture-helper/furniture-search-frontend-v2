"use client";

import type {UseCatalogMetadataResult} from "@/hooks/useCatalogMetadata";
import Spinner from "@/components/ui/spinner";
import Link from "next/link";

export default function TrackedCatalogSummary({metadata, isLoading, error}: UseCatalogMetadataResult) {

    if (isLoading) {
        return <Spinner label="Loading catalog statistics" />;
    }

    if (error) {
        return (
            <p role="alert" className="text-sm text-foreground/50">
                Catalog statistics are unavailable: {error}
            </p>
        );
    }

    if (!metadata) {
        return null;
    }

    const formatCount = new Intl.NumberFormat("en").format;
    const productLabel = metadata.product_count === 1 ? "product" : "products";
    const siteCount = metadata.domains.length;
    const siteLabel = siteCount === 1 ? "site" : "sites";

    return (
        <p className="text-sm text-foreground/50" aria-live="polite">
            Tracking <span className="font-semibold text-accent">{formatCount(metadata.product_count)}</span>{" "}
            {productLabel} across{" "}
            <Link href="/tracked-sites" className="font-semibold text-accent hover:underline">
                {formatCount(siteCount)} {siteLabel}
            </Link>
        </p>
    );
}
