import {useCallback} from "react";
import {ProductApiResponse, useProductData} from "@/hooks/useProductData";

export function useRandomProduct() {
    const retrieveProduct = useCallback(async (): Promise<ProductApiResponse | null> => {
        const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.API_BASE_URL;
        if (!apiBaseUrl) {
            throw new Error("API base URL is not configured");
        }

        const res = await fetch(`${apiBaseUrl}/products/random`, {cache: "no-store"});
        if (!res.ok) {
            throw new Error(`Request failed with status ${res.status}`);
        }
        return res.json();
    }, []);

    return useProductData(retrieveProduct);
}
