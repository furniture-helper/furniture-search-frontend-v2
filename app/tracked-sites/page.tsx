import type {Metadata} from "next";
import TrackedSitesPageContent from "@/components/elements/TrackedSitesPageContent";

export const metadata: Metadata = {
    title: "Tracked Sites | wherecanibuythis.lk",
    description: "Browse the retailers tracked by wherecanibuythis.lk.",
};

export default function TrackedSitesPage() {
    return <TrackedSitesPageContent />;
}
