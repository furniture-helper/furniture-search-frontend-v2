import type {Metadata} from "next";
import ProductPageContent from "@/components/elements/ProductPageContent";
import SimilarProducts, {AtOtherStores} from "@/components/elements/SimilarProducts";
import {Suspense} from "react";
import Spinner from "@/components/ui/spinner";
import {getProductMetadata, getServerProduct} from "@/utils/server-product";

const TITLE_OVERRIDE = "I'm feeling lucky!";

export async function generateMetadata(): Promise<Metadata> {
    const productResult = await getServerProduct("products/random");

    return {
        ...getProductMetadata(productResult, TITLE_OVERRIDE),
        robots: {
            index: false,
            follow: false,
        },
    };
}

async function ProductContent() {
    const productResult = await getServerProduct("products/random");

    const atOtherStoresContent = productResult.product
        ? <AtOtherStores product={productResult.product}/>
        : null;
    const similarProductsContent = productResult.product
        ? <SimilarProducts product={productResult.product}/>
        : null;

    return (
        <ProductPageContent
            {...productResult}
            atOtherStoresContent={atOtherStoresContent}
            similarProductsContent={similarProductsContent}
        />
    );
}

export default function Product() {
    return (
        <Suspense fallback={<Spinner label="Loading product" className="min-h-screen"/>}>
            <ProductContent/>
        </Suspense>
    );
}
