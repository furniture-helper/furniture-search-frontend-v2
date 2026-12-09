import type {Metadata} from "next";
import FavouritesPageContent from "@/components/elements/FavouritesPageContent";

export const metadata: Metadata = {
    title: "Favourites | wherecanibuythis.lk",
    description: "View products saved to your favourites.",
};

export default function FavouritesPage() {
    return <FavouritesPageContent />;
}
