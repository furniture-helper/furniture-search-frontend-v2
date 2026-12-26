"use client";

import {InfoIcon} from "lucide-react";
import {Tooltip, TooltipContent, TooltipTrigger} from "@/components/ui/tooltip";

export default function DigestNotificationTooltip() {
    return (
        <Tooltip>
            <TooltipTrigger
                type="button"
                delay={0}
                aria-label="What is a digest notification?"
                className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
                <InfoIcon size={16} aria-hidden="true"/>
            </TooltipTrigger>
            <TooltipContent>
                Each digest email lists the current prices and availability of your favourite products, along with any
                recent
                price changes.
            </TooltipContent>
        </Tooltip>
    );
}
