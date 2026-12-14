import type {Metadata} from "next";
import {Suspense} from "react";
import PriceDropList from "@/components/elements/PriceDropList";
import Spinner from "@/components/ui/spinner";

export const metadata: Metadata = {
    title: "Relative Price Drops | wherecanibuythis.lk",
    description: "Browse the top relative price drops across tracked retailers.",
};

export default function RelativePriceDropsPage() {
    return (
        <div className="mx-auto w-full max-w-[1200px] flex-1 px-5 py-8">
            <h1 className="font-serif text-2xl">Relative Price Drops</h1>
            <section aria-label="Top relative price drops" className="mt-4">
                <Suspense fallback={<Spinner label="Loading relative price drops" className="min-h-32"/>}>
                    <PriceDropList type="relative" limit={25}/>
                </Suspense>
            </section>
        </div>
    );
}
