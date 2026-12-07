"use client"

import {useMemo} from "react";
import {Product} from "@/types/ProductTypes";
import {useSimilarProducts} from "@/hooks/useSimilarProducts";
import SimilarProductsEntry from "@/components/elements/SimilarProductEntry";
import ProductFilters, {useProductFilters} from "@/components/elements/ProductFilters";
import Spinner from "@/components/ui/spinner";

export type Props = {
    product: Product;
}

export default function SimilarProducts(props: Props) {
    const {similarProducts, isLoading, error} = useSimilarProducts(props.product.url, 0.3, 0.3);
    const products = useMemo(() => similarProducts.map((entry) => entry.product), [similarProducts]);
    const filters = useProductFilters(products);
    const visibleSimilarProducts = similarProducts.filter((entry) => filters.matchesProduct(entry.product));
    const uniqueRetailers = Array.from(new Set(visibleSimilarProducts.map(p => new URL(p.product.url).hostname)));

    return (
        <div className="flex flex-col gap-2 border-foreground/10 p-2">
            <span className="font-serif text-lg">Compare</span>
            <span
                className="font-light text-sm text-foreground/50 -mt-3">{visibleSimilarProducts.length} similar product{visibleSimilarProducts.length !== 1 ? "s" : ""} are also available at {uniqueRetailers.length} other retailer{uniqueRetailers.length !== 1 ? "s" : ""}</span>
            <ProductFilters filters={filters}/>
            {error ? (
                <span className="text-sm text-red-500">{error}</span>
            ) : isLoading ? (
                <Spinner label="Loading comparisons"/>
            ) : visibleSimilarProducts.length ? (
                <div className="flex flex-col gap-4">
                    {visibleSimilarProducts.map((entry, index) => (
                        <SimilarProductsEntry key={index} product={entry.product}
                                              confidence={entry.cosine_similarity_finetuned_768}
                                              sourceUrl={props.product.url}/>
                    ))}
                </div>
            ) : (
                <span className="text-sm text-foreground/50">
                    {filters.hasActiveFilters
                        ? "No similar products match the selected filters."
                        : "No similar products found."}
                </span>
            )}
        </div>
    )
}