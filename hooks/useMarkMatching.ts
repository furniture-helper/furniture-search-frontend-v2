import {useState} from "react";

export type MatchingMark = {
    url1: string;
    url2: string;
    isMatching: boolean;
}

export function useMarkMatching() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const markMatching = async (mark: MatchingMark) => {
        setIsLoading(true);
        setError(null);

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
                },
            });

            if (!response.ok) {
                const message = `Error marking products: ${response.statusText || response.status}`;
                console.log(message);
                setError(message);
            }
        } catch (err) {
            console.log(err);
            setError(err instanceof Error ? err.message : "Failed to mark products");
        } finally {
            setIsLoading(false);
        }
    };

    return {markMatching, isLoading, error};
}
