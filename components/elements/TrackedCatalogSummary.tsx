import type {CatalogMetadata} from "@/types/CatalogMetadata";
import Link from "next/link";

export default function TrackedCatalogSummary({metadata}: {metadata: CatalogMetadata}) {
    const formatCount = new Intl.NumberFormat("en").format;
    const productLabel = metadata.product_count === 1 ? "product" : "products";
    const siteCount = metadata.domains.length;
    const siteLabel = siteCount === 1 ? "site" : "sites";

    return (
        <p className="text-sm text-foreground/50" aria-live="polite">
            Tracking <span className="font-semibold text-accent">{formatCount(metadata.product_count)}</span>{" "}
            {productLabel} across{" "}
            <Link
                href="/tracked-sites"
                aria-label={`View ${formatCount(siteCount)} tracked ${siteLabel}`}
                className="font-semibold text-accent hover:underline"
            >
                {formatCount(siteCount)} {siteLabel}
            </Link>
        </p>
    );
}
