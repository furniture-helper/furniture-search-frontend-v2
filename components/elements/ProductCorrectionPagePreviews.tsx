"use client";

import {useState} from "react";
import type {ProductCorrectionPageState} from "@/hooks/useProductCorrectionPages";

export default function ProductCorrectionPagePreviews({
                                                          sourcePage,
                                                          minimizedPage,
                                                      }: {
    sourcePage: ProductCorrectionPageState;
    minimizedPage: ProductCorrectionPageState;
}) {
    return (
        <section aria-label="Page previews" className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <PagePreview title="Minimized HTML" page={minimizedPage}/>
            <PagePreview title="Source HTML" page={sourcePage}/>
        </section>
    );
}

function PagePreview({
                         title,
                         page,
                     }: {
    title: string;
    page: ProductCorrectionPageState;
}) {
    return (
        <section className="flex min-w-0 flex-col gap-2">
            <h2 className="text-sm font-semibold">
                {title}
            </h2>
            <div className="relative h-[55vh] min-h-64 overflow-hidden border border-border bg-white">
                {page.isLoading ? (
                    <p role="status" className="p-4 text-sm text-muted-foreground">Loading page…</p>
                ) : page.error ? (
                    <p role="alert" className="p-4 text-sm text-destructive">{page.error}</p>
                ) : page.url ? (
                    <PageFrame key={page.url} title={title} url={page.url}/>
                ) : (
                    <p role="status" className="p-4 text-sm text-muted-foreground">Page preview unavailable.</p>
                )}
            </div>
        </section>
    );
}

function PageFrame({title, url}: { title: string; url: string }) {
    const [hasError, setHasError] = useState(false);

    if (hasError) {
        return <p role="alert" className="p-4 text-sm text-destructive">Unable to display {title.toLowerCase()}.</p>;
    }

    return (
        <iframe
            title={title}
            src={url}
            sandbox=""
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="h-full w-full border-0 md:h-[125%] md:w-[125%] md:origin-top-left md:scale-[0.8]"
        />
    );
}
