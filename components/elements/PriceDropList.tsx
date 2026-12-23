import Image from "next/image";
import Link from "next/link";
import {
    fetchAbsolutePriceDrops,
    fetchRelativePriceDrops,
    type PriceDrop,
    type PriceDropType,
} from "@/utils/price-drops";
import {formatPriceWithCommas} from "@/utils/price-utils";
import {getDomainFromUrl, getProductPagePath} from "@/utils/url-utils";
import {isExternalImageSource} from "@/utils/image-utils";

type Props = {
    type: PriceDropType;
    limit: number;
};

function formatPercent(value: number): string {
    return Number.isInteger(value) ? value.toString() : value.toFixed(1);
}

function getImageSource(priceDrop: PriceDrop): string {
    const imageUrl = priceDrop.image_url;
    if (!imageUrl) {
        return "/assets/no_image_available.jpg";
    }

    const resolvedImageUrl = new URL(imageUrl, priceDrop.url);
    return resolvedImageUrl.pathname === "/_next/image" ? resolvedImageUrl.href : imageUrl;
}

export default async function PriceDropList({type, limit}: Props) {
    let priceDrops: PriceDrop[] = [];
    let error: string | null = null;

    try {
        priceDrops = type === "absolute"
            ? await fetchAbsolutePriceDrops()
            : await fetchRelativePriceDrops();
    } catch (fetchError) {
        error = fetchError instanceof Error ? fetchError.message : "Failed to load price drops";
    }

    const visiblePriceDrops = priceDrops.slice(0, Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 0);

    return (
        error ? (
            <p className="py-3 text-sm text-destructive" role="alert">{error}</p>
        ) : visiblePriceDrops.length === 0 ? (
            <p className="py-3 text-sm text-muted-foreground">No price drops in the last 24 hours.</p>
        ) : (
            <ul>
                {visiblePriceDrops.map((priceDrop) => {
                    const savings = priceDrop.old_price - priceDrop.new_price;
                    const relativeSavings = (savings / priceDrop.old_price) * 100;
                    const imageSrc = getImageSource(priceDrop);

                    return (
                        <li key={priceDrop.url} className="border-b border-border first:border-t">
                            <Link
                                href={getProductPagePath(priceDrop.title, priceDrop.url)}
                                className="group block p-3 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                                <article className="flex items-center gap-4">
                                    <Image
                                        src={imageSrc}
                                        unoptimized={isExternalImageSource(imageSrc)}
                                        alt={priceDrop.title}
                                        width={72}
                                        height={72}
                                        className="size-[72px] shrink-0 object-contain"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs text-muted-foreground">
                                            {getDomainFromUrl(priceDrop.url)}
                                        </p>
                                        <p className="line-clamp-2 text-sm font-medium text-foreground group-hover:text-accent">
                                            {priceDrop.title}
                                        </p>
                                        <p className="mt-1 text-sm">
                                            <span className="font-semibold">
                                                LKR {formatPriceWithCommas(priceDrop.new_price)}
                                            </span>
                                            {" "}
                                            <span className="ml-1 font-medium text-success">
                                                (- LKR {formatPriceWithCommas(savings)}, -{formatPercent(relativeSavings)}%)
                                            </span>
                                        </p>
                                    </div>
                                </article>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        )
    );
}
