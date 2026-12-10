"use client"

import {useMemo} from "react";
import ProductFilters, {useProductFilters} from "@/components/elements/ProductFilters";
import ProductGroupListing from "@/components/elements/ProductGroupListing";
import {ProductGroup} from "@/types/ProductTypes";

export type Props = {
    searchResults: ProductGroup[];
    error: string | null;
}

export default function SearchResults({searchResults, error}: Props) {
    const products = useMemo(() => searchResults.flat(), [searchResults]);
    const filters = useProductFilters(products);

    const visibleSearchResults = searchResults
        .map((productGroup) => productGroup.filter(filters.matchesProduct))
        .filter((productGroup) => productGroup.length > 0);

    const searchResultsJsonLd = !error && searchResults.length > 0 ? {
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: searchResults.map((productGroup, index) => {
            const bestPriceProduct = productGroup.reduce((best, product) =>
                product.price < best.price ? product : best
            );

            return {
                "@type": "ListItem",
                position: index + 1,
                item: {
                    "@type": "Product",
                    name: bestPriceProduct.title,
                    image: bestPriceProduct.imageUrl,
                    offers: productGroup.map((product) => ({
                        "@type": "Offer",
                        url: product.url,
                        price: product.price.toString(),
                        priceCurrency: "LKR",
                        availability: `https://schema.org/${product.availability ? "InStock" : "OutOfStock"}`,
                    })),
                },
            };
        }),
    } : null;

    return (
        <>
        {searchResultsJsonLd && (
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{__html: JSON.stringify(searchResultsJsonLd).replace(/</g, "\\u003c")}}
            />
        )}
        <div className="flex flex-col gap-4 p-5">

            <ProductFilters filters={filters}/>

            {error ? (
                <span className="text-red-500">{error}</span>
            ) : (
                visibleSearchResults.length === 0 ? (
                    <div className="flex min-h-[60vh] w-full items-center justify-center">
                        <span className="text-center">
                            {filters.hasActiveFilters ? "No products match the selected filters." : "No products found."}
                        </span>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {visibleSearchResults.map((productGroup, index) => (
                            <ProductGroupListing key={index} products={productGroup}/>
                        ))}
                    </div>
                )
            )}
        </div>
        </>
    )
}