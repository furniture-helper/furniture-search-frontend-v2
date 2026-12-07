"use client"

import {useProduct} from "@/hooks/useProduct";
import {useSearchParams} from "next/navigation";
import ProductPageContent from "@/components/elements/ProductPageContent";
import {Suspense} from "react";

function ProductContent() {
    const params = useSearchParams();

    const url = params.get("url");
    return <ProductPageContent {...useProduct(url)}/>;
}

export default function Product() {
    return (
        <Suspense fallback={<span>Loading...</span>}>
            <ProductContent/>
        </Suspense>
    );
}
