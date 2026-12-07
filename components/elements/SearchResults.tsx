"use client"

import {useMemo} from "react";
import {useSearchResults} from "@/hooks/useSearchResults";
import ProductFilters, {useProductFilters} from "@/components/elements/ProductFilters";
import PrimarySearchBar from "@/components/elements/PrimarySearchBar";
import ProductGroupListing from "@/components/elements/ProductGroupListing";
import Spinner from "@/components/ui/spinner";

export type Props = {
    searchQuery: string
}
export default function SearchResults({searchQuery}: Props) {
    const {searchResults, isLoading, error} = useSearchResults(searchQuery);
    const products = useMemo(() => searchResults.flat(), [searchResults]);
    const filters = useProductFilters(products);

    const visibleSearchResults = searchResults
        .map((productGroup) => productGroup.filter(filters.matchesProduct))
        .filter((productGroup) => productGroup.length > 0);

    return (
        <div className="flex flex-col gap-4 p-5">

            <PrimarySearchBar searchQuery={decodeURIComponent(searchQuery).replaceAll("-", " ")}/>
            <ProductFilters filters={filters}/>

            {error ? (
                <span className="text-red-500">{error}</span>
            ) : isLoading ? (
                <Spinner label="Loading search results" className="min-h-[60vh]"/>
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
    )
}