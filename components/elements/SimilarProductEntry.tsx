"use client";

import {useState} from "react";
import Link from "next/link";
import type {Product} from "@/types/ProductTypes";
import {getDomainFromUrl, getProductPagePath} from "@/utils/url-utils";
import {formatPriceWithCommas} from "@/utils/price-utils";
import StockDot from "@/components/elements/StockDot";
import Image from "next/image";
import ProductMatchFeedback from "@/components/elements/ProductMatchFeedback";
import {isExternalImageSource} from "@/utils/image-utils";

export type Props = {
    product: Product;
    confidence: number;
    sourceUrl: string;
}

export default function SimilarProductsEntry(props: Props) {
    const fallbackImage = "/assets/no_image_available.jpg";
    const productPagePath = getProductPagePath(props.product.title, props.product.url);
    const domain = getDomainFromUrl(props.product.url);
    const [imageSrc, setImageSrc] = useState(props.product.imageUrl);

    return (
        <div className="flex flex-row gap-2 border-b-1 border-foreground/10 p-2">
            <Link href={productPagePath} aria-label={props.product.title} className="shrink-0">
                <Image src={imageSrc}
                       unoptimized={isExternalImageSource(imageSrc)}
                       alt={props.product.title}
                       width={50}
                       height={50}
                       className="h-[50px] w-[50px] object-cover mt-1"
                       onError={() => {
                           if (imageSrc !== fallbackImage) {
                               setImageSrc(fallbackImage);
                           }
                       }}
                />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-3">
                <Link href={productPagePath} className="flex flex-col">
                    <div className="flex flex-row w-full justify-between">
                        <span className="font-bold text-sm">{props.product.title}</span>
                        <StockDot availability={props.product.availability}/>
                    </div>
                    <span className="font-light text-sm text-foreground/50">
                        {domain}
                    </span>
                </Link>
                <div className="flex flex-col items-start gap-2">
                    <Link href={productPagePath} className="flex min-w-0 flex-col items-start">
                        <span className="font-bold text-sm text-foreground/50">
                            LKR {formatPriceWithCommas(props.product.price)}
                        </span>
                        <span className="text-xs text-foreground/40">
                            Confidence: {props.confidence.toFixed(2)}
                        </span>
                    </Link>
                    <ProductMatchFeedback productUrl={props.product.url} sourceUrl={props.sourceUrl}/>
                </div>
            </div>
        </div>
    )
}