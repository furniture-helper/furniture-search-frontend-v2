"use client";

import {useCallback, useEffect, useState} from "react";
import {useAuth} from "@/hooks/useAuth";

export const DIGEST_PREFERENCES = ["daily", "weekly", "monthly", "none"] as const;
export type DigestPreference = typeof DIGEST_PREFERENCES[number];

export function isDigestPreference(value: unknown): value is DigestPreference {
    return typeof value === "string" && DIGEST_PREFERENCES.some((preference) => preference === value);
}

function getApiBaseUrl(): string {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
    if (!apiBaseUrl) {
        throw new Error("API base URL is not configured.");
    }
    return apiBaseUrl;
}

async function fetchDigestPreference(accessToken: string, signal: AbortSignal): Promise<DigestPreference> {
    const response = await fetch(`${getApiBaseUrl()}/notifications/digest/preferences`, {
        headers: {
            "Authorization": `Bearer ${accessToken}`,
        },
        cache: "no-store",
        signal,
    });
    if (!response.ok) {
        throw new Error(`Loading digest preferences failed with status ${response.status}.`);
    }

    const payload: unknown = await response.json();
    if (
        typeof payload !== "object"
        || payload === null
        || Array.isArray(payload)
        || !("preference" in payload)
        || !isDigestPreference(payload.preference)
    ) {
        throw new Error("Digest preferences request returned an invalid response.");
    }

    return payload.preference;
}

async function postDigestPreference(accessToken: string, preference: DigestPreference): Promise<void> {
    const response = await fetch(`${getApiBaseUrl()}/notifications/digest/preferences`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`,
        },
        body: JSON.stringify({preference}),
    });
    if (!response.ok) {
        throw new Error(`Saving digest preferences failed with status ${response.status}.`);
    }
}

export function useDigestPreference() {
    const {status: authStatus, accessToken} = useAuth();
    const [preferenceState, setPreferenceState] = useState<{
        accessToken: string;
        value: DigestPreference;
    } | null>(null);
    const [requestVersion, setRequestVersion] = useState(0);
    const [completedRequest, setCompletedRequest] = useState<{
        accessToken: string;
        version: number;
    } | null>(null);
    const [errorState, setErrorState] = useState<{ accessToken: string; message: string } | null>(null);
    const preference = preferenceState?.accessToken === accessToken ? preferenceState.value : null;
    const error = errorState?.accessToken === accessToken ? errorState.message : null;
    const isRequestLoading = authStatus === "authenticated"
        && Boolean(accessToken)
        && (
            completedRequest?.accessToken !== accessToken
            || completedRequest.version !== requestVersion
        );

    const refreshPreference = useCallback(() => {
        setRequestVersion((version) => version + 1);
    }, []);

    useEffect(() => {
        if (authStatus !== "authenticated" || !accessToken) {
            return;
        }

        const controller = new AbortController();
        void fetchDigestPreference(accessToken, controller.signal)
            .then((nextPreference) => {
                if (controller.signal.aborted) return;
                setPreferenceState({accessToken, value: nextPreference});
                setErrorState(null);
            })
            .catch((cause: unknown) => {
                if (controller.signal.aborted) return;
                setErrorState({
                    accessToken,
                    message: cause instanceof Error ? cause.message : "Unable to load digest preferences.",
                });
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setCompletedRequest({accessToken, version: requestVersion});
                }
            });

        return () => controller.abort();
    }, [accessToken, authStatus, requestVersion]);

    const savePreference = useCallback(async (nextPreference: DigestPreference) => {
        if (authStatus !== "authenticated" || !accessToken) {
            throw new Error("You must be logged in to update digest preferences.");
        }

        await postDigestPreference(accessToken, nextPreference);
        setPreferenceState({accessToken, value: nextPreference});
        setErrorState(null);
    }, [accessToken, authStatus]);

    return {
        authStatus,
        preference,
        isLoading: authStatus === "loading"
            || (authStatus === "authenticated" && (isRequestLoading || (!preference && error === null))),
        error,
        refreshPreference,
        savePreference,
    };
}
