import {ThumbsDownIcon, ThumbsUpIcon} from "lucide-react";
import {Button} from "@/components/ui/button";

type FeedbackButtonProps = {
    disabled?: boolean;
    onClick: () => void;
}

export function ThumbsUpButton({disabled, onClick}: FeedbackButtonProps) {
    return (
        <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Mark products as similar"
            title="Products are similar"
            disabled={disabled}
            onClick={onClick}
            className="text-foreground/60 hover:text-foreground cursor-pointer"
        >
            <ThumbsUpIcon/>
        </Button>
    );
}

export function ThumbsDownButton({disabled, onClick}: FeedbackButtonProps) {
    return (
        <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Mark products as not similar"
            title="Products are not similar"
            disabled={disabled}
            onClick={onClick}
            className="text-foreground/60 hover:text-foreground cursor-pointer"
        >
            <ThumbsDownIcon/>
        </Button>
    );
}
