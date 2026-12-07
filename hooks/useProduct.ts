import {useCallback} from "react";
import {ProductApiResponse, useProductData} from "@/hooks/useProductData";

export function useProduct(url: string | null) {
    const retrieveProduct = useCallback(async (): Promise<ProductApiResponse | null> => {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/products?url=${encodeURIComponent(url ?? "")}`
        );
        if (!res.ok) {
            throw new Error(`Request failed with status ${res.status}`);
        }
        return res.json();
    }, [url]);

    return useProductData(retrieveProduct, Boolean(url), "No URL provided");
}
