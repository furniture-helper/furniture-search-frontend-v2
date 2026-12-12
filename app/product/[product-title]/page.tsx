import type {Metadata} from "next";
import ProductPageContent from "@/components/elements/ProductPageContent";
import SimilarProducts from "@/components/elements/SimilarProducts";
import {Suspense} from "react";
import Spinner from "@/components/ui/spinner";
import {getProductMetadata, getServerProduct} from "@/utils/server-product";

type Props = {
    searchParams: Promise<{url?: string | string[]}>;
};

async function getProductUrl(searchParams: Props["searchParams"]): Promise<string | null> {
    const {url} = await searchParams;
    return Array.isArray(url) ? url[0] ?? null : url ?? null;
}

export async function generateMetadata({searchParams}: Props): Promise<Metadata> {
    const productUrl = await getProductUrl(searchParams);
    const productResult = await getServerProduct("products", productUrl ?? undefined);

    return getProductMetadata(productResult);
}

async function ProductContent({searchParams}: Props) {
    const productUrl = await getProductUrl(searchParams);
    const productResult = await getServerProduct("products", productUrl ?? undefined);

    const similarProductsContent = productResult.product
        ? <SimilarProducts product={productResult.product}/>
        : null;

    return <ProductPageContent {...productResult} similarProductsContent={similarProductsContent}/>;
}

export default function Product(props: Props) {
    return (
        <Suspense fallback={<Spinner label="Loading product" className="min-h-screen"/>}>
            <ProductContent {...props}/>
        </Suspense>
    );
}
