"use client"

import Image from "next/image"
import Link from "next/link";
import type {ReactNode} from "react";
import {useEffect, useState} from "react"
import {Product} from "@/types/ProductTypes";
import {getDomainFromUrl, getProductPagePath} from "@/utils/url-utils";
import {getBrandLogo} from "@/utils/logo-utils";
import StockChip from "@/components/elements/StockChip";
import {formatPriceWithCommas} from "@/utils/price-utils";
import {Button} from "@/components/ui/button";
import {CheckIcon, CopyIcon, ExternalLinkIcon} from "lucide-react";
import LastUpdatedChip from "@/components/elements/LastUpdatedChip";
import FavouriteToggleButton from "@/components/ui/favourite-toggle-button";

export type Props = {
    product: Product;
    children?: ReactNode;
}

export default function ProductView(props: Props) {
    const [copyError, setCopyError] = useState<string | null>(null);
    const [isCopied, setIsCopied] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const updateScrollState = () => setIsScrolled(window.scrollY > 24);
        updateScrollState();
        window.addEventListener("scroll", updateScrollState, {passive: true});
        return () => window.removeEventListener("scroll", updateScrollState);
    }, []);

    const copyProductUrl = async () => {
        try {
            const productPageUrl = new URL(
                getProductPagePath(props.product.title, props.product.url),
                window.location.origin,
            );
            await navigator.clipboard.writeText(productPageUrl.href);
            setIsCopied(true);
            setCopyError(null);
        } catch {
            setIsCopied(false);
            setCopyError("Unable to copy URL");
        }
    };

    return (
        <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
            <div className="flex flex-col gap-5">
                <div
                    className={`sticky top-0 z-20 flex flex-col items-center border-b border-foreground/10 bg-background px-2 transition-all duration-200 md:flex-1 ${
                        isScrolled ? "gap-1 py-1 shadow-md" : "gap-2 py-3"
                    }`}>
                    <Image src={props.product.imageUrl}
                           alt={props.product.title}
                           width={200}
                           height={200}
                           loading="eager"
                           fetchPriority="high"
                           className={`object-cover transition-all duration-200 ${
                               isScrolled ? "h-16 w-16" : "h-[200px] w-[200px]"
                           }`}
                    />
                    <span className={`w-full text-center font-serif transition-all duration-200 ${
                        isScrolled ? "text-sm" : "text-2xl"
                    }`}>{props.product.title}</span>
                    <span className={`font-bold leading-relaxed transition-all duration-200 ${
                        isScrolled ? "text-lg" : "text-3xl"
                    }`}>
                        LKR {formatPriceWithCommas(props.product.price)}
                    </span>
                </div>

                <div className="flex flex-col w-full p-5 bg-foreground-accent gap-5">
                    <div className="flex flex-row justify-between items-center">
                        <div className="flex flex-row gap-2 w-full items-center">
                            <Image src={getBrandLogo(getDomainFromUrl(props.product.url))}
                                   alt={getDomainFromUrl(props.product.url)}
                                   width={50}
                                   height={50}
                            />
                            <span className="text-md italic">{getDomainFromUrl(props.product.url)}</span>
                        </div>

                        <StockChip availability={props.product.availability}/>
                    </div>

                    <Button
                        nativeButton={false}
                        role="link"
                        render={
                            <Link
                                href={props.product.url}
                                target="_blank"
                                rel="noopener noreferrer"
                            />
                        }
                        variant="default"
                        className="rounded-none bg-accent cursor-pointer hover:bg-accent/80 py-5 w-full"
                    >
                        <span className="font-bold text-xs">View on {getDomainFromUrl(props.product.url)}</span>
                        <ExternalLinkIcon aria-hidden="true" className="text-accent-foreground"/>
                    </Button>

                    <div className="flex flex-row justify-between items-center">
                        <LastUpdatedChip product={props.product}/>

                        <div className="flex flex-col items-end gap-1">
                            <div className="flex flex-row gap-2">
                                <FavouriteToggleButton productUrl={props.product.url}/>
                                <Button type="button" variant="outline" onClick={copyProductUrl}
                                        aria-label={isCopied ? "Product URL copied" : "Copy product URL"}
                                        className="h-10 min-w-10 w-auto cursor-pointer flex flex-row justify-center gap-2 items-center rounded-none bg-foreground-accent px-3 py-0 hover:bg-foreground/10">
                                    {isCopied ? <CheckIcon/> : <CopyIcon/>}
                                    {isCopied ? "Copied" : ""}
                                </Button>
                            </div>
                            {copyError && <span role="status" className="text-sm text-red-500">{copyError}</span>}
                        </div>
                    </div>

                </div>
                {props.children}
            </div>
        </div>
    )
}