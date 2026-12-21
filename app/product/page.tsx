import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {Suspense} from "react";
import ProductPageContent from "@/components/elements/ProductPageContent";
import SimilarProducts, {AtOtherStores} from "@/components/elements/SimilarProducts";
import Spinner from "@/components/ui/spinner";
import {getProductMetadata, getServerProduct} from "@/utils/server-product";

export const instant = false;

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
    if (productResult.notFound) {
        notFound();
    }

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
            canonicalizeUrl
        />
    );
}

export default function Product({searchParams}: Props) {
    return (
        <Suspense fallback={<Spinner label="Loading product" className="min-h-screen"/>}>
            <ProductContent searchParams={searchParams}/>
        </Suspense>
    );
}
