import {Suspense} from "react";
import type {Product, SimilarProductEntry} from "@/types/ProductTypes";
import Spinner from "@/components/ui/spinner";
import SimilarProductsClient from "@/components/elements/SimilarProductsClient";
import {getServerSimilarProducts} from "@/utils/server-similar-products";
import SubheaderText from "@/components/ui/subheader-text";

export type Props = {
    product: Product;
}

async function SimilarProductsContent({product}: Props) {
    let similarProducts: SimilarProductEntry[] = [];
    let error: string | null = null;

    try {
        similarProducts = await getServerSimilarProducts(product.url, 0.3, 0.3);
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
            <SubheaderText>Compare</SubheaderText>
            <Suspense fallback={<Spinner label="Loading comparisons"/>}>
                <SimilarProductsContent product={product}/>
            </Suspense>
        </div>
    );
}
