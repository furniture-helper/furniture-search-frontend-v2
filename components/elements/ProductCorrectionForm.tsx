"use client";

import {useState, type FormEvent} from "react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import type {Product} from "@/types/ProductTypes";
import type {ProductCorrectionFields, ProductCorrectionType} from "@/types/ProductCorrectionTypes";

function getEditableImageUrl(value: string): string {
    try {
        const url = new URL(value);
        return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch {
        return "";
    }
}

type Props = {
    product: Product;
    isSubmitting: boolean;
    submitError: string | null;
    onSubmit: (fields: ProductCorrectionFields) => Promise<void>;
};

export default function ProductCorrectionForm({
    product,
    isSubmitting,
    submitError,
    onSubmit,
}: Props) {
    const [title, setTitle] = useState(product.title);
    const [price, setPrice] = useState(String(product.price));
    const [imageUrl, setImageUrl] = useState(() => getEditableImageUrl(product.imageUrl));
    const [availability, setAvailability] = useState(product.availability);
    const [correctionType, setCorrectionType] = useState<ProductCorrectionType>("product");
    const [validationError, setValidationError] = useState<string | null>(null);
    const isDirty = correctionType !== "product"
        || title !== product.title
        || price !== String(product.price)
        || imageUrl !== getEditableImageUrl(product.imageUrl)
        || availability !== product.availability;

    const submitForm = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setValidationError(null);

        const parsedPrice = Number(price);
        if (correctionType === "product" &&
            (!title.trim() || !price.trim() || !Number.isFinite(parsedPrice) || parsedPrice < 0)) {
            setValidationError("Enter a product title and a valid non-negative price.");
            return;
        }

        await onSubmit({
            type: correctionType,
            product_title: correctionType === "product" ? title.trim() : null,
            product_image: correctionType === "product" ? imageUrl.trim() || null : null,
            product_price: correctionType === "product" ? parsedPrice : null,
            in_stock: correctionType === "product" ? availability : null,
        });
    };

    return (
        <form onSubmit={submitForm} className="flex flex-col gap-4">
            <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
                correctionType === "product" ? "lg:grid-cols-5" : "lg:grid-cols-1"
            }`}>
                <div className="flex flex-col gap-1.5 text-sm">
                    <Label id="correction-type-label" className="font-bold">Page type</Label>
                    <Select
                        value={correctionType}
                        onValueChange={(value) => {
                            if (value === "product" || value === "not_product") {
                                setCorrectionType(value);
                                setValidationError(null);
                            }
                        }}
                    >
                        <SelectTrigger
                            aria-labelledby="correction-type-label"
                            className="w-full rounded-none font-normal"
                        >
                            <SelectValue/>
                        </SelectTrigger>
                        <SelectContent className="rounded-none">
                            <SelectItem value="product" className="rounded-none">Product</SelectItem>
                            <SelectItem value="not_product" className="rounded-none">Not a product</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                {correctionType === "product" && (
                    <>
                        <div className="flex flex-col gap-1.5 text-sm">
                            <Label htmlFor="correction-title" className="font-bold">Product title</Label>
                            <Input
                                id="correction-title"
                                autoComplete="off"
                                required
                                value={title}
                                onChange={(event) => setTitle(event.target.value)}
                                className="rounded-none font-normal"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5 text-sm">
                            <Label htmlFor="correction-price" className="font-bold">Price (LKR)</Label>
                            <Input
                                id="correction-price"
                                type="number"
                                min="0"
                                step="any"
                                required
                                value={price}
                                onChange={(event) => setPrice(event.target.value)}
                                className="rounded-none font-normal"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5 text-sm">
                            <Label htmlFor="correction-image-url" className="font-bold">Image URL</Label>
                            <Input
                                id="correction-image-url"
                                type="url"
                                value={imageUrl}
                                onChange={(event) => setImageUrl(event.target.value)}
                                className="rounded-none font-normal"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5 text-sm">
                            <Label id="correction-availability-label" className="font-bold">Availability</Label>
                            <Select
                                value={availability ? "in-stock" : "out-of-stock"}
                                onValueChange={(value) => {
                                    if (value === "in-stock" || value === "out-of-stock") {
                                        setAvailability(value === "in-stock");
                                    }
                                }}
                            >
                                <SelectTrigger
                                    aria-labelledby="correction-availability-label"
                                    className="w-full rounded-none font-normal"
                                >
                                    <SelectValue/>
                                </SelectTrigger>
                                <SelectContent className="rounded-none">
                                    <SelectItem value="in-stock" className="rounded-none">In stock</SelectItem>
                                    <SelectItem value="out-of-stock" className="rounded-none">Out of stock</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </>
                )}
            </div>
            {(validationError || submitError) && (
                <p role="alert" className="text-sm text-destructive">{validationError ?? submitError}</p>
            )}
            <div className="flex justify-end">
                <Button
                    type="submit"
                    disabled={isSubmitting || !isDirty}
                    className={`rounded-none ${
                        isDirty && !isSubmitting
                            ? "bg-accent text-accent-foreground hover:bg-accent/85"
                            : "bg-muted text-muted-foreground hover:bg-muted"
                    }`}
                >
                    {isSubmitting ? "Submitting…" : "Submit correction"}
                </Button>
            </div>
        </form>
    );
}
