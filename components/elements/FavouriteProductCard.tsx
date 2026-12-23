"use client";

import Image from "next/image";
import Link from "next/link";
import {useState} from "react";
import {Trash2Icon} from "lucide-react";
import {getDomainFromUrl, getProductPagePath} from "@/utils/url-utils";
import {Button} from "@/components/ui/button";
import {useFavourites} from "@/hooks/useFavourites";
import {useToast} from "@/components/ui/toast";
import {useProduct} from "@/hooks/useProduct";
import Spinner from "@/components/ui/spinner";
import StockDot from "@/components/elements/StockDot";
import {formatPriceWithCommas} from "@/utils/price-utils";
import {isExternalImageSource} from "@/utils/image-utils";

export default function FavouriteProductCard({url}: { url: string }) {
    const fallbackImage = "/assets/no_image_available.jpg";
    const {product, isLoading, error} = useProduct(url);
    const [hasImageError, setHasImageError] = useState(false);
    const {removeFavourite} = useFavourites();
    const {showToast} = useToast();

    const remove = async () => {
        if (await removeFavourite(url)) {
            showToast("Removed from favourites");
        }
    };

    if (isLoading) {
        return (
            <article
                className="flex items-center justify-center border border-foreground/10 bg-card p-3 text-card-foreground">
                <Spinner label="Loading favourite" className="min-h-20"/>
            </article>
        );
    }

    if (!product) {
        return (
            <article
                className="relative flex flex-col border-b-2 border-foreground/10 bg-card p-3 text-card-foreground sm:border sm:border-foreground/10">
                <Link
                    href={getProductPagePath("product", url)}
                    aria-label={`View product from ${getDomainFromUrl(url) || "unknown store"}`}
                    className="absolute inset-0 z-0 rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                />
                <div className="pointer-events-none relative z-10 flex flex-1 flex-col">
                    <span className="text-xs text-foreground/50">{getDomainFromUrl(url) || "Unknown store"}</span>
                    <p className="mt-2 font-serif text-lg">Product details unavailable</p>
                    {error && <p className="mt-1 text-sm text-red-500" role="status">{error}</p>}
                </div>
                <Button type="button" variant="outline" onClick={remove}
                        className="relative z-20 mt-3 cursor-pointer rounded-none">
                    <Trash2Icon aria-hidden="true"/>
                    Remove
                </Button>
            </article>
        );
    }

    const productPagePath = getProductPagePath(product.title, product.url);
    const imageSrc = hasImageError ? fallbackImage : (product.imageUrl || fallbackImage);

    return (
        <article
            className="relative flex flex-col border-b-2 border-foreground/10 bg-card p-3 text-card-foreground sm:border sm:border-foreground/10">
            <Link
                href={productPagePath}
                aria-label={`View ${product.title}`}
                className="absolute inset-0 z-0 rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            <div className="pointer-events-none relative z-10 flex flex-col gap-3">
                <div className="flex gap-3">
                    <Image
                        src={imageSrc}
                        unoptimized={isExternalImageSource(imageSrc)}
                        alt={product.title}
                        width={80}
                        height={80}
                        className="h-20 w-20 shrink-0 object-cover"
                        onError={() => {
                            if (!hasImageError) setHasImageError(true);
                        }}
                    />

                    <div className="flex min-w-0 flex-1 flex-col">
                        <span className="line-clamp-2 font-serif text-lg hover:underline">
                            {product.title}
                        </span>
                        <span
                            className="text-xs text-foreground/50">{getDomainFromUrl(product.url) || "Unknown store"}</span>

                        <div className="flex items-center justify-between gap-2">
                    <span className="font-bold tracking-[0.03em]">
                        LKR {formatPriceWithCommas(product.price)}
                    </span>
                            <div className="flex items-center gap-2">
                                <StockDot availability={product.availability}/>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={remove}
                                    aria-label={`Remove ${product.title} from favourites`}
                                    title="Remove from favourites"
                                    className="pointer-events-auto relative z-20 size-9 shrink-0 cursor-pointer rounded-none text-foreground/60 hover:bg-red-600/10 hover:text-red-600"
                                >
                                    <Trash2Icon aria-hidden="true"/>
                                </Button>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </article>
    );
}
