"use client";

import Tagline from "@/components/elements/Tagline";
import PrimarySearchBar from "@/components/elements/PrimarySearchBar";
import {Button} from "@/components/ui/button";
import {ShuffleIcon} from "lucide-react";
import TrackedCatalogSummary from "@/components/elements/TrackedCatalogSummary";
import TrackedSitesCarousel from "@/components/elements/TrackedSitesCarousel";
import {useCatalogMetadata} from "@/hooks/useCatalogMetadata";

export default function Home() {
    const catalogMetadata = useCatalogMetadata();

    return (
        <div className="flex flex-1 flex-col">
            <section className="flex flex-1 items-center justify-center p-5">
                <div className="flex w-full max-w-[720px] flex-col items-center gap-6">
                    <Tagline/>
                    <TrackedCatalogSummary {...catalogMetadata}/>
                    <PrimarySearchBar/>

                    <a href={"/product/random"}>
                        <Button type="submit" variant="default"
                                className="rounded-none bg-accent cursor-pointer hover:bg-accent/80 p-5">
                            <span>I&#39;m feeling lucky</span>
                            <ShuffleIcon className="text-accent-foreground"/>
                        </Button>
                    </a>
                </div>
            </section>
            <TrackedSitesCarousel domains={catalogMetadata.metadata?.domains ?? []}/>
        </div>
    );
}
