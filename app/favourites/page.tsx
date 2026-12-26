import type {Metadata} from "next";
import FavouritesPageContent from "@/components/elements/FavouritesPageContent";

export const metadata: Metadata = {
    title: "Favourites | wherecanibuythis.lk",
    description: "View products saved to your favourites.",
    robots: {
        index: false,
        follow: false,
    },
};

export default function FavouritesPage() {
    return <FavouritesPageContent authFrontendUri={process.env.AUTH_FRONTEND_URI!}/>;
}
