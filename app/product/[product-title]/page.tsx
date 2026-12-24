import type {Metadata} from "next";
import {Suspense} from "react";
import ProductPageContent from "@/components/elements/ProductPageContent";
import SimilarProducts, {AtOtherStores} from "@/components/elements/SimilarProducts";
import Spinner from "@/components/ui/spinner";
import {getProductMetadata, getServerProduct} from "@/utils/server-product";
import {notFound} from "next/navigation";
import {cacheLife} from "next/cache";

export const instant = false;

const PRODUCT_CACHE_LIFE = {stale: 300, revalidate: 43200, expire: 86400};

type Props = {
    searchParams: Promise<{ url?: string | string[] }>;
};

async function getProductUrl(searchParams: Props["searchParams"]): Promise<string | null> {
    const {url} = await searchParams;
    return Array.isArray(url) ? url[0] ?? null : url ?? null;
}

export async function generateMetadata({searchParams}: Props): Promise<Metadata> {
    const productUrl = await getProductUrl(searchParams);
    return getCachedProductMetadata(productUrl);
}

async function getCachedProductMetadata(productUrl: string | null): Promise<Metadata> {
    "use cache";
    cacheLife(PRODUCT_CACHE_LIFE);

    const productResult = await getServerProduct("products", productUrl ?? undefined);
    return getProductMetadata(productResult);
}

async function CachedProductContent({productUrl}: { productUrl: string | null }) {
    "use cache";
    cacheLife(PRODUCT_CACHE_LIFE);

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
        />
    );
}

async function ProductContent({searchParams}: Props) {
    const productUrl = await getProductUrl(searchParams);
    return <CachedProductContent productUrl={productUrl}/>;
}

export default function Product({searchParams}: Props) {
    return (
        <Suspense fallback={<Spinner label="Loading product" className="min-h-screen"/>}>
            <ProductContent searchParams={searchParams}/>
        </Suspense>
    );
}
