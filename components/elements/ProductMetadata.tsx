"use client";

import {useEffect, useState} from "react";
import SubheaderText from "@/components/ui/subheader-text";
import {useAuth} from "@/hooks/useAuth";
import type {ProductMetadata} from "@/types/ProductTypes";
import {formatTimeAgo} from "@/utils/time-utils";

type ProductMetadataApiResponse = {
    url: string;
    s3_key: string | null;
    detected_at: string | null;
    last_crawled_at: string | null;
    last_minimized_at: string | null;
    last_classified_at: string | null;
    last_inferred_at: string | null;
    last_embedded_at: string | null;
};

type MetadataRequestState =
    | { productUrl: string; status: "loading" }
    | { productUrl: string; status: "error"; error: string }
    | { productUrl: string; status: "loaded"; metadata: ProductMetadata };

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNullableString(value: unknown): value is string | null {
    return value === null || typeof value === "string";
}

function isNullableTimestamp(value: unknown): value is string | null {
    return value === null
        || (typeof value === "string" && Number.isFinite(Date.parse(value)));
}

function isProductMetadataApiResponse(value: unknown): value is ProductMetadataApiResponse {
    return isRecord(value)
        && typeof value.url === "string"
        && isNullableString(value.s3_key)
        && isNullableTimestamp(value.detected_at)
        && isNullableTimestamp(value.last_crawled_at)
        && isNullableTimestamp(value.last_minimized_at)
        && isNullableTimestamp(value.last_classified_at)
        && isNullableTimestamp(value.last_inferred_at)
        && isNullableTimestamp(value.last_embedded_at);
}

function toDate(value: string | null): Date | null {
    return value === null ? null : new Date(value);
}

function toProductMetadata(data: ProductMetadataApiResponse): ProductMetadata {
    return {
        url: data.url,
        s3_key: data.s3_key,
        detected_at: toDate(data.detected_at),
        last_crawled_at: toDate(data.last_crawled_at),
        last_minimized_at: toDate(data.last_minimized_at),
        last_classified_at: toDate(data.last_classified_at),
        last_inferred_at: toDate(data.last_inferred_at),
        last_embedded_at: toDate(data.last_embedded_at),
    };
}

function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Failed to load product metadata";
}

function formatValue(value: string | Date | null): string {
    if (value === null) {
        return "—";
    }

    return value instanceof Date
        ? new Intl.DateTimeFormat(undefined, {dateStyle: "medium", timeStyle: "short"}).format(value)
        : value;
}

export default function ProductMetadata({productUrl}: { productUrl: string }) {
    const {isAuthenticated, role, accessToken} = useAuth();
    const [requestState, setRequestState] = useState<MetadataRequestState | null>(null);
    const isDeveloper = isAuthenticated && role === "developer";

    useEffect(() => {
        if (!isDeveloper || !accessToken) {
            return;
        }

        const controller = new AbortController();

        const fetchMetadata = async () => {
            setRequestState({productUrl, status: "loading"});
            try {
                const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
                if (!apiBaseUrl) {
                    throw new Error("API base URL is not configured");
                }

                const query = new URLSearchParams({url: productUrl});
                const response = await fetch(`${apiBaseUrl}/products/metadata?${query}`, {
                    headers: {
                        "Authorization": `Bearer ${accessToken}`,
                    },
                    cache: "no-store",
                    signal: controller.signal,
                });
                if (!response.ok) {
                    throw new Error(`Metadata request failed with status ${response.status}`);
                }

                const data: unknown = await response.json();
                if (!isProductMetadataApiResponse(data)) {
                    throw new Error("Unexpected product metadata response format");
                }

                if (!controller.signal.aborted) {
                    setRequestState({
                        productUrl,
                        status: "loaded",
                        metadata: toProductMetadata(data),
                    });
                }
            } catch (cause) {
                if (!controller.signal.aborted) {
                    setRequestState({
                        productUrl,
                        status: "error",
                        error: getErrorMessage(cause),
                    });
                }
            }
        };

        void fetchMetadata();

        return () => controller.abort();
    }, [accessToken, isDeveloper, productUrl]);

    if (!isDeveloper) {
        return null;
    }

    const currentRequestState = requestState?.productUrl === productUrl ? requestState : null;
    const metadata = currentRequestState?.status === "loaded" ? currentRequestState.metadata : null;
    const displayedError = !accessToken
        ? "Your developer session is missing an access token."
        : currentRequestState?.status === "error" ? currentRequestState.error : null;
    const isLoading = Boolean(accessToken)
        && (currentRequestState === null || currentRequestState.status === "loading");
    const rows: [string, string | Date | null][] = metadata ? [
        ["URL", metadata.url],
        ["S3 key", metadata.s3_key],
        ["Detected at", metadata.detected_at],
        ["Last crawled at", metadata.last_crawled_at],
        ["Last minimized at", metadata.last_minimized_at],
        ["Last classified at", metadata.last_classified_at],
        ["Last inferred at", metadata.last_inferred_at],
        ["Last embedded at", metadata.last_embedded_at],
    ] : [];

    return (
        <section className="flex flex-col gap-2 border-foreground/10 p-2">
            <SubheaderText>Product metadata</SubheaderText>
            {isLoading ? (
                <p role="status" className="text-sm text-foreground/50">Loading product metadata...</p>
            ) : displayedError ? (
                <p role="alert" className="text-sm text-red-500">Failed to load product metadata: {displayedError}</p>
            ) : metadata ? (
                <table className="w-full table-fixed border-collapse border border-border text-left text-sm">
                    <colgroup>
                        <col className="w-36 sm:w-48"/>
                        <col/>
                    </colgroup>
                    <thead className="bg-muted">
                    <tr>
                        <th scope="col" className="border border-border px-3 py-2 font-semibold">Field</th>
                        <th scope="col" className="border border-border px-3 py-2 font-semibold">Value</th>
                    </tr>
                    </thead>
                    <tbody>
                    {rows.map(([label, value]) => (
                        <tr key={label} className="even:bg-muted/40">
                            <th scope="row"
                                className="break-words border border-border px-3 py-2 align-top font-medium">
                                {label}
                            </th>
                            <td className="break-all border border-border px-3 py-2 align-top text-foreground/80">
                                {value instanceof Date ? (
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                        <time dateTime={value.toISOString()}>{formatValue(value)}</time>
                                        <span
                                            className="whitespace-nowrap border border-accent/30 bg-accent/5 px-2 py-0.5 text-xs font-medium text-accent">
                                            {formatTimeAgo(value)}
                                        </span>
                                    </div>
                                ) : value ?? "—"}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            ) : null}
        </section>
    );
}
