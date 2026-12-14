import type {Metadata} from "next";
import {Suspense} from "react";
import PriceDropList from "@/components/elements/PriceDropList";
import Spinner from "@/components/ui/spinner";

export const metadata: Metadata = {
    title: "Absolute Price Drops | wherecanibuythis.lk",
    description: "Browse the top absolute price drops across tracked retailers.",
};

export default function AbsolutePriceDropsPage() {
    return (
        <div className="mx-auto w-full max-w-[1200px] flex-1 px-5 py-8">
            <h1 className="font-serif text-2xl">Absolute Price Drops</h1>
            <section aria-label="Top absolute price drops" className="mt-4">
                <Suspense fallback={<Spinner label="Loading absolute price drops" className="min-h-32"/>}>
                    <PriceDropList type="absolute" limit={25}/>
                </Suspense>
            </section>
        </div>
    );
}
