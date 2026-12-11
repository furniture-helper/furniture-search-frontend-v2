import {useState} from "react";
import {useAuth} from "@/hooks/useAuth";

export type MarkMatchingResult =
    | {success: true}
    | {success: false; error: string};

export type MatchingMark = {
    url1: string;
    url2: string;
    isMatching: boolean;
}

export function useMarkMatching() {
    const [isLoading, setIsLoading] = useState(false);
    const {accessToken} = useAuth();

    const markMatching = async (mark: MatchingMark): Promise<MarkMatchingResult> => {
        if (!accessToken) {
            return {success: false, error: "You must be authenticated to mark products"};
        }

        setIsLoading(true);

        try {
            const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
            if (!apiBaseUrl) {
                throw new Error("API base URL is not configured");
            }

            const response = await fetch(`${apiBaseUrl}/products/mark-matching`, {
                method: "POST",
                body: JSON.stringify(mark),
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}`,
                },
            });

            if (!response.ok) {
                const message = `Error marking products: ${response.statusText || response.status}`;
                console.log(message);
                return {success: false, error: message};
            }

            return {success: true};
        } catch (err) {
            console.log(err);
            return {success: false, error: err instanceof Error ? err.message : "Failed to mark products"};
        } finally {
            setIsLoading(false);
        }
    };

    return {markMatching, isLoading};
}
