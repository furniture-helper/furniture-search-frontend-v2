import {Suspense} from "react";
import type {Product, SimilarProductEntry} from "@/types/ProductTypes";
import Spinner from "@/components/ui/spinner";
import SimilarProductsClient from "@/components/elements/SimilarProductsClient";
import {getServerSimilarProducts} from "@/utils/server-similar-products";
import SubheaderText from "@/components/ui/subheader-text";
import AtOtherStoresEntry from "@/components/elements/AtOtherStoresEntry";
import {getDomainFromUrl} from "@/utils/url-utils";

export type Props = {
    product: Product;
}

async function AtOtherStoresContent({product}: Props) {
    let similarProducts: SimilarProductEntry[] = [];
    let error: string | null = null;

    try {
        similarProducts = await getServerSimilarProducts(product.url, 0.3, 0.7);
    } catch (requestError) {
        error = requestError instanceof Error ? requestError.message : "Failed to load products from other stores";
    }

    const bestMatchByDomain = new Map<string, SimilarProductEntry>();
    for (const entry of similarProducts) {
        if (entry.title_similarity < 0.3 || entry.cosine_similarity_finetuned_768 < 0.7) {
            continue;
        }

        const domain = getDomainFromUrl(entry.product.url) || entry.product.url;
        const currentMatch = bestMatchByDomain.get(domain);
        if (!currentMatch || entry.cosine_similarity_finetuned_768 > currentMatch.cosine_similarity_finetuned_768) {
            bestMatchByDomain.set(domain, entry);
        }
    }

    return (
        <>
            {error ? (
                <span className="text-sm text-red-500">{error}</span>
            ) : bestMatchByDomain.size > 0 ? (
                <div className="flex flex-col gap-4">
                    {Array.from(bestMatchByDomain.values()).map((entry) => (
                        <AtOtherStoresEntry
                            key={entry.product.url}
                            product={entry.product}
                            confidence={entry.cosine_similarity_finetuned_768}
                            sourceUrl={product.url}
                        />
                    ))}
                </div>
            ) : (
                <span className="text-sm text-foreground/50">No products available at other stores.</span>
            )}
        </>
    );
}

export function AtOtherStores({product}: Props) {
    return (
        <div className="flex flex-col gap-2 border-foreground/10 p-2">
            <SubheaderText>At other stores</SubheaderText>
            <Suspense fallback={<Spinner label="Loading other stores"/>}>
                <AtOtherStoresContent product={product}/>
            </Suspense>
        </div>
    );
}

async function SimilarProductsContent({product}: Props) {
    let similarProducts: SimilarProductEntry[] = [];
    let error: string | null = null;

    try {
        similarProducts = await getServerSimilarProducts(product.url, 0.0, 0.5);
    } catch (requestError) {
        error = requestError instanceof Error ? requestError.message : "Failed to load similar products";
    }

    return (
        <SimilarProductsClient
            similarProducts={similarProducts}
            sourceUrl={product.url}
            error={error}
        />
    );
}

export default function SimilarProducts({product}: Props) {
    return (
        <div className="flex flex-col gap-2 border-foreground/10 p-2">
            <SubheaderText>Similar products</SubheaderText>
            <Suspense fallback={<Spinner label="Loading similar products"/>}>
                <SimilarProductsContent product={product}/>
            </Suspense>
        </div>
    );
}
