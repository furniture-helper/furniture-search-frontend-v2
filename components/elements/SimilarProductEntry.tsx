"use client";

import {useState} from "react";
import Link from "next/link";
import {Product} from "@/types/ProductTypes";
import {getDomainFromUrl, getProductPagePath} from "@/utils/url-utils";
import {formatPriceWithCommas} from "@/utils/price-utils";
import StockDot from "@/components/elements/StockDot";
import Image from "next/image";
import {useMarkMatching} from "@/hooks/useMarkMatching";
import {ThumbsDownButton, ThumbsUpButton} from "@/components/ui/matching-feedback-buttons";
import {useToast} from "@/components/ui/toast";
import {useDialog} from "@/components/ui/dialog-provider";
import Spinner from "@/components/ui/spinner";
import {useAuth} from "@/hooks/useAuth";

export type Props = {
    product: Product;
    confidence: number;
    sourceUrl: string;
}

export default function SimilarProductsEntry(props: Props) {
    const fallbackImage = "/assets/no_image_available.jpg";
    const productPagePath = getProductPagePath(props.product.title, props.product.url);
    const [imageSrc, setImageSrc] = useState(props.product.imageUrl);
    const {markMatching, isLoading} = useMarkMatching();
    const {showToast} = useToast();
    const {showDialog} = useDialog();
    const {isAuthenticated, role} = useAuth();
    const canProvideFeedback = isAuthenticated && role === "developer";

    const submitMark = async (isMatching: boolean) => {
        const result = await markMatching({
            url1: props.sourceUrl,
            url2: props.product.url,
            isMatching,
        });
        if (result.success) {
            showToast(isMatching ? "Marked products as similar" : "Marked products as not similar");
        } else {
            showDialog({
                title: "Unable to mark product",
                description: result.error,
                variant: "error",
            });
        }
    };

    return (
        <div className="flex flex-row gap-2 border-b-1 border-foreground/10 p-2">
            <Link href={productPagePath} aria-label={props.product.title} className="shrink-0">
                <Image src={imageSrc}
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
                        {getDomainFromUrl(props.product.url)}
                    </span>
                </Link>
                <div className="flex flex-row items-center justify-between gap-2">
                    <Link href={productPagePath} className="flex min-w-0 flex-col items-start">
                        <span className="font-bold text-sm text-foreground/50">
                            LKR {formatPriceWithCommas(props.product.price)}
                        </span>
                        <span className="text-xs text-foreground/40">
                            Confidence: {props.confidence.toFixed(2)}
                        </span>
                    </Link>
                    <div className="flex h-9 shrink-0 items-center justify-center">
                        {canProvideFeedback && (isLoading ? (
                            <Spinner label="Saving feedback" className="min-h-0 w-5"/>
                        ) : (
                            <div className="flex gap-1">
                                <ThumbsUpButton onClick={() => submitMark(true)}/>
                                <ThumbsDownButton onClick={() => submitMark(false)}/>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}