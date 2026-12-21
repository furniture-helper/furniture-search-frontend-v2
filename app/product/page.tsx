import type {Metadata} from "next";
import {notFound} from "next/navigation";
import ProductPageContent from "@/components/elements/ProductPageContent";
import SimilarProducts, {AtOtherStores} from "@/components/elements/SimilarProducts";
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

export default async function Product({searchParams}: Props) {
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
