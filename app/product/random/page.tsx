import type {Metadata} from "next";
import ProductPageContent from "@/components/elements/ProductPageContent";
import {Suspense} from "react";
import Spinner from "@/components/ui/spinner";
import {getProductMetadata, getServerProduct} from "@/utils/server-product";

const TITLE_OVERRIDE = "I'm feeling lucky!";

export async function generateMetadata(): Promise<Metadata> {
    const productResult = await getServerProduct("products/random");

    return getProductMetadata(productResult, TITLE_OVERRIDE);
}

async function ProductContent() {
    const productResult = await getServerProduct("products/random");

    return <ProductPageContent {...productResult}/>;
}

export default function Product() {
    return (
        <Suspense fallback={<Spinner label="Loading product" className="min-h-screen"/>}>
            <ProductContent/>
        </Suspense>
    );
}
