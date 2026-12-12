import {Suspense} from "react";
import Link from "next/link";
import Tagline from "@/components/elements/Tagline";
import PrimarySearchBar from "@/components/elements/PrimarySearchBar";
import {Button} from "@/components/ui/button";
import {ShuffleIcon} from "lucide-react";
import TrackedSitesShowcase from "@/components/elements/TrackedSitesShowcase";
import Spinner from "@/components/ui/spinner";
import PopularSearches from "@/components/elements/PopularSearches";

export default function Home() {
    return (
        <div className="flex flex-1 flex-col">
            <section className="flex flex-1 items-center justify-center p-5">
                <div className="flex w-full max-w-[720px] flex-col items-center gap-6">
                    <Tagline/>
                    <PrimarySearchBar/>

                    <Link href={"/product/random"}>
                        <Button type="submit" variant="default"
                                className="rounded-none bg-accent cursor-pointer hover:bg-accent/80 p-5">
                            <span>I&#39;m feeling lucky</span>
                            <ShuffleIcon className="text-accent-foreground"/>
                        </Button>
                    </Link>
                </div>
            </section>
            <PopularSearches/>
            <Suspense fallback={<Spinner label="Loading tracked sites" className="min-h-32"/>}>
                <TrackedSitesShowcase/>
            </Suspense>
        </div>
    );
}
