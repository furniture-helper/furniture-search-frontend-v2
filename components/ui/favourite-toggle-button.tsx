"use client";

import {LoaderCircle, StarIcon} from "lucide-react";
import {useState} from "react";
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
    const {isFavourite, isReady, toggleFavourite} = useFavourites();
    const {showToast} = useToast();
    const [isToggling, setIsToggling] = useState(false);
    const productIsFavourite = isFavourite(productUrl);

    const toggleProductFavourite = async () => {
        setIsToggling(true);
        try {
            const result = await toggleFavourite(productUrl);
            if (showFeedback && result !== "failed") {
                showToast(result === "added" ? "Added to favourites" : "Removed from favourites");
            }
        } finally {
            setIsToggling(false);
        }
    };

    return (
        <Button
            type="button"
            variant="outline"
            onClick={toggleProductFavourite}
            disabled={!isReady || isToggling}
            aria-busy={isToggling}
            aria-label={isToggling ? "Updating favourites" : productIsFavourite ? "Remove from favourites" : "Add to favourites"}
            aria-pressed={productIsFavourite}
            title={productIsFavourite ? "Remove from favourites" : "Add to favourites"}
            className="size-10 cursor-pointer rounded-none border-border bg-foreground-accent p-0 text-accent hover:bg-foreground/10"
        >
            {isToggling ? (
                <LoaderCircle aria-hidden="true" className="animate-spin"/>
            ) : (
                <StarIcon
                    aria-hidden="true"
                    fill={productIsFavourite ? "currentColor" : "none"}
                />
            )}
        </Button>
    );
}
