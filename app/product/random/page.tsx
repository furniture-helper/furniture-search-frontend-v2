"use client"

import ProductPageContent from "@/components/elements/ProductPageContent";
import {Suspense} from "react";
import {useRandomProduct} from "@/hooks/useRandomProduct";

function ProductContent() {
    return <ProductPageContent {...useRandomProduct()}/>;
}

export default function Product() {
    return (
        <Suspense fallback={<span>Loading...</span>}>
            <ProductContent/>
        </Suspense>
    );
}
