import {useCallback, useState} from "react";
import {useAuth} from "@/hooks/useAuth";
import type {PageLabelCorrection} from "@/types/ProductCorrectionTypes";

function getErrorMessage(error: unknown, fallback: string): string {
    return error instanceof Error ? error.message : fallback;
}

export function useSubmitProductCorrection() {
    const {accessToken} = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const clearError = useCallback(() => setError(null), []);

    const submit = useCallback(async (correction: PageLabelCorrection): Promise<boolean> => {
        setError(null);
        if (!accessToken) {
            setError("Your session is no longer authenticated. Please sign in again.");
            return false;
        }

        setIsSubmitting(true);
        try {
            const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
            if (!apiBaseUrl) {
                throw new Error("API base URL is not configured");
            }

            const response = await fetch(`${apiBaseUrl}/correct`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}`,
                },
                body: JSON.stringify(correction),
            });
            if (!response.ok) {
                throw new Error(`Correction request failed with status ${response.status}`);
            }

            return true;
        } catch (cause) {
            setError(getErrorMessage(cause, "Failed to submit product correction"));
            return false;
        } finally {
            setIsSubmitting(false);
        }
    }, [accessToken]);

    return {submit, isSubmitting, error, clearError};
}
