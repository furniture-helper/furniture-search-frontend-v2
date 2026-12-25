"use client";

import ProductView from "@/components/elements/ProductView";
import ProductCorrectionDrawer from "@/components/elements/ProductCorrectionDrawer";
import PrimarySearchBar from "@/components/elements/PrimarySearchBar";
import PriceHistoryView from "@/components/elements/PriceHistoryView";
import {UseProductDataResult} from "@/hooks/useProductData";
import Spinner from "@/components/ui/spinner";
import type {ReactNode} from "react";
import {useEffect} from "react";
import {useRouter} from "next/navigation";
import {getProductPagePath} from "@/utils/url-utils";
import ProductMetadata from "@/components/elements/ProductMetadata";

type Props = UseProductDataResult & {
    atOtherStoresContent: ReactNode;
    similarProductsContent: ReactNode;
    canonicalizeUrl?: boolean;
    structuredData?: {
        imageUrl: string | null;
        availability: boolean | null;
    } | null;
};

export default function ProductPageContent(props: Props) {
    const {product, isLoading, error, structuredData} = props;
    const router = useRouter();
    const canonicalPath = product ? getProductPagePath(product.title, product.url) : null;

    useEffect(() => {
        if (!props.canonicalizeUrl || !canonicalPath) {
            return;
        }

        router.replace(canonicalPath, {scroll: false});
    }, [props.canonicalizeUrl, canonicalPath, router]);

    const productJsonLd = product ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.title,
        ...(structuredData?.imageUrl ? {image: structuredData.imageUrl} : {}),
        offers: {
            "@type": "Offer",
            url: product.url,
            price: product.price.toString(),
            priceCurrency: "LKR",
            ...(typeof structuredData?.availability === "boolean"
                ? {availability: `https://schema.org/${structuredData.availability ? "InStock" : "OutOfStock"}`}
                : {}),
        },
    } : null;

    return (
        <>
            {productJsonLd && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{__html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c")}}
                />
            )}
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
                                <ProductMetadata productUrl={product.url}/>
                                {props.atOtherStoresContent}
                                <PriceHistoryView product={product}/>
                                {props.similarProductsContent}
                            </ProductView>
                            <ProductCorrectionDrawer key={product.url} product={product}/>
                        </div>
                    ) : (
                        <span>Product not found</span>
                    )}
                </div>
            </div>
        </>
    );
}
