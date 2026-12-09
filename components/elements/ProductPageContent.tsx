"use client";

import ProductView from "@/components/elements/ProductView";
import PrimarySearchBar from "@/components/elements/PrimarySearchBar";
import PriceHistoryView from "@/components/elements/PriceHistoryView";
import SimilarProducts from "@/components/elements/SimilarProducts";
import {UseProductDataResult} from "@/hooks/useProductData";
import Spinner from "@/components/ui/spinner";
import {useEffect} from "react";

type Props = UseProductDataResult & {
    titleOverride?: string;
};

export default function ProductPageContent(props: Props) {
    const {product, isLoading, error, titleOverride} = props;

    useEffect(() => {
        const title = titleOverride ?? (product?.title ? `${product.title} in Sri Lanka` : undefined);
        if (title) {
            document.title = title;
        }
    }, [product?.title, titleOverride]);

    return (
        <div className="flex flex-col p-5">
            <PrimarySearchBar key={product?.title ?? ""} searchQuery={product?.title || ""}/>

            <div className="flex flex-col">
                {error ? (
                    <span className="text-red-500">{error}</span>
                ) : isLoading ? (
                    <Spinner label="Loading product" className="min-h-[60vh]"/>
                ) : product ? (
                    <div className="flex flex-col gap-5">
                        <ProductView product={product}>
                            <PriceHistoryView product={product}/>
                            <SimilarProducts product={product}/>
                        </ProductView>
                    </div>
                ) : (
                    <span>Product not found</span>
                )}
            </div>
        </div>
    );
}
