"use client"

import ProductPageContent from "@/components/elements/ProductPageContent";
import {Suspense} from "react";
import {useRandomProduct} from "@/hooks/useRandomProduct";
import Spinner from "@/components/ui/spinner";

function ProductContent() {
    return <ProductPageContent {...useRandomProduct()} titleOverride="I'm feeling lucky!"/>;
}

export default function Product() {
    return (
        <Suspense fallback={<Spinner label="Loading product" className="min-h-screen"/>}>
            <ProductContent/>
        </Suspense>
    );
}
