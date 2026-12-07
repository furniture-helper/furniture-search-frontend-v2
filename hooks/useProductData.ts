import {Product} from "@/types/ProductTypes";
import {useEffect, useState} from "react";
import {normalizeUrl} from "@/utils/url-utils";

export type ProductApiResponse = {
    url: string;
    title: string;
    price: string;
    image_url?: string | null;
    in_stock: boolean | null;
};

export type UseProductDataResult = {
    product: Product | null;
    isLoading: boolean;
    error: string | null;
};

export function useProductData(
    retrieveProduct: () => Promise<ProductApiResponse | null>,
    enabled = true,
    disabledError: string | null = null,
): UseProductDataResult {
    const [product, setProduct] = useState<Product | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!enabled) {
            return;
        }

        let isActive = true;

        const fetchData = async () => {
            setIsLoading(true);
            setError(null);

            try {
                const data = await retrieveProduct();
                if (!data) {
                    throw new Error("Product not found");
                }

                if (isActive) {
                    const parsedPrice = Number.parseFloat(data.price);
                    setProduct({
                        url: data.url,
                        title: data.title,
                        price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
                        imageUrl: normalizeUrl(data.image_url ?? "") || "/assets/no_image_available.jpg",
                        availability: data.in_stock ?? false,
                    });
                }
            } catch (err) {
                if (isActive) {
                    setProduct(null);
                    setError(err instanceof Error ? err.message : "Failed to load product");
                }
            } finally {
                if (isActive) {
                    setIsLoading(false);
                }
            }
        };

        void fetchData();

        return () => {
            isActive = false;
        };
    }, [retrieveProduct, enabled, disabledError]);

    return {
        product: enabled ? product : null,
        isLoading: enabled ? isLoading : false,
        error: enabled ? error : disabledError,
    };
}
