"use client";

import {StarIcon} from "lucide-react";
import {Button} from "@/components/ui/button";
import {useFavourites} from "@/hooks/useFavourites";
import {useToast} from "@/components/ui/toast";

export type FavouriteToggleButtonProps = {
    productUrl: string;
    showFeedback?: boolean;
};

export default function FavouriteToggleButton({
    productUrl,
    showFeedback = true,
}: FavouriteToggleButtonProps) {
    const {isFavourite, toggleFavourite} = useFavourites();
    const {showToast} = useToast();
    const productIsFavourite = isFavourite(productUrl);

    const toggleProductFavourite = () => {
        const isNowFavourite = toggleFavourite(productUrl);
        if (showFeedback) {
            showToast(isNowFavourite ? "Added to favourites" : "Removed from favourites");
        }
    };

    return (
        <Button
            type="button"
            variant="outline"
            onClick={toggleProductFavourite}
            aria-label={productIsFavourite ? "Remove from favourites" : "Add to favourites"}
            aria-pressed={productIsFavourite}
            title={productIsFavourite ? "Remove from favourites" : "Add to favourites"}
            className="size-10 cursor-pointer rounded-none border-border bg-foreground-accent p-0 text-accent hover:bg-foreground/10"
        >
            <StarIcon
                aria-hidden="true"
                fill={productIsFavourite ? "currentColor" : "none"}
            />
        </Button>
    );
}
