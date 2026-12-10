import type {Metadata} from "next";
import {Suspense} from "react";
import Spinner from "@/components/ui/spinner";
import TrackedSitesPageContent from "@/components/elements/TrackedSitesPageContent";

export const metadata: Metadata = {
    title: "Tracked Sites | wherecanibuythis.lk",
    description: "Browse the retailers tracked by wherecanibuythis.lk.",
};

export default function TrackedSitesPage() {
    return (
        <Suspense fallback={<Spinner label="Loading tracked sites" className="min-h-[40vh]"/>}>
            <TrackedSitesPageContent/>
        </Suspense>
    );
}
