"use client"

import {useMemo} from "react";
import type {SimilarProductEntry} from "@/types/ProductTypes";
import SimilarProductsEntry from "@/components/elements/SimilarProductEntry";
import ProductFilters, {useProductFilters} from "@/components/elements/ProductFilters";

type Props = {
    similarProducts: SimilarProductEntry[];
    sourceUrl: string;
    error: string | null;
};

export default function SimilarProductsClient({similarProducts, sourceUrl, error}: Props) {
    const matchesBySimilarity = useMemo(
        () => similarProducts.filter((entry) =>
            entry.title_similarity >= 0
            && entry.cosine_similarity_finetuned_768 >= 0.5
            && entry.cosine_similarity_finetuned_768 < 0.7
        ),
        [similarProducts]
    );
    const products = useMemo(() => matchesBySimilarity.map((entry) => entry.product), [matchesBySimilarity]);
    const filters = useProductFilters(products);
    const visibleSimilarProducts = matchesBySimilarity.filter((entry) => filters.matchesProduct(entry.product));
    const uniqueRetailers = Array.from(new Set(visibleSimilarProducts.map((entry) => new URL(entry.product.url).hostname)));

    return (
        <>
            <span className="font-light text-sm text-foreground/50 -mt-3">
                {visibleSimilarProducts.length} similar product{visibleSimilarProducts.length !== 1 ? "s" : ""} are also
                available at {uniqueRetailers.length} other retailer{uniqueRetailers.length !== 1 ? "s" : ""}
            </span>
            <ProductFilters filters={filters}/>
            {error ? (
                <span className="text-sm text-red-500">{error}</span>
            ) : visibleSimilarProducts.length ? (
                <div className="flex flex-col gap-4">
                    {visibleSimilarProducts.map((entry, index) => (
                        <SimilarProductsEntry
                            key={index}
                            product={entry.product}
                            confidence={entry.cosine_similarity_finetuned_768}
                            sourceUrl={sourceUrl}
                        />
                    ))}
                </div>
            ) : (
                <span className="text-sm text-foreground/50">
                    {filters.hasActiveFilters
                        ? "No similar products match the selected filters."
                        : "No similar products found."}
                </span>
            )}
        </>
    );
}
