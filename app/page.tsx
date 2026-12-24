import {Suspense} from "react";
import Link from "next/link";
import Tagline from "@/components/elements/Tagline";
import PrimarySearchBar from "@/components/elements/PrimarySearchBar";
import {Button} from "@/components/ui/button";
import {ShuffleIcon} from "lucide-react";
import TrackedSitesShowcase from "@/components/elements/TrackedSitesShowcase";
import Spinner from "@/components/ui/spinner";
import PopularSearches from "@/components/elements/PopularSearches";
import AbsolutePriceDrops from "@/components/elements/AbsolutePriceDrops";
import RelativePriceDrops from "@/components/elements/RelativePriceDrops";
import type {Metadata} from "next";

export const metadata: Metadata = {
    title: "Where can I buy this in Sri Lanka?",
    description: "Search Sri Lankan retailers, compare product prices, track price history, and discover current deals.",
};

export default function Home() {
    return (
        <div className="flex flex-1 flex-col gap-5">
            <section className="flex flex-1 items-center justify-center p-5">
                <div className="flex w-full max-w-[720px] flex-col items-center gap-6">
                    <Tagline/>
                    <PrimarySearchBar/>

                    <Button
                        nativeButton={false}
                        role="link"
                        render={<Link href="/product/random"/>}
                        variant="default"
                        className="rounded-none bg-accent cursor-pointer hover:bg-accent/80 p-5"
                    >
                        <span>I&#39;m feeling lucky</span>
                        <ShuffleIcon aria-hidden="true" className="text-accent-foreground"/>
                    </Button>
                </div>
            </section>
            <PopularSearches/>
            <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-12 px-5 pb-8 md:flex-row">
                <AbsolutePriceDrops limit={5}/>
                <RelativePriceDrops limit={5}/>
            </div>
            <Suspense fallback={<Spinner label="Loading tracked sites" className="min-h-32"/>}>
                <TrackedSitesShowcase/>
            </Suspense>
        </div>
    );
}
