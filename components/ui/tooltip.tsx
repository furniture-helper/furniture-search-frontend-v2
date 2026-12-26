"use client"

import * as React from "react"
import {Tooltip as TooltipPrimitive} from "@base-ui/react/tooltip"
import {cn} from "cn"

function Tooltip({...props}: TooltipPrimitive.Root.Props) {
    return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({...props}: TooltipPrimitive.Trigger.Props) {
    return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
                            className,
                            side = "top",
                            sideOffset = 6,
                            ...props
                        }: TooltipPrimitive.Popup.Props &
    Pick<TooltipPrimitive.Positioner.Props, "side" | "sideOffset">) {
    return (
        <TooltipPrimitive.Portal>
            <TooltipPrimitive.Positioner side={side} sideOffset={sideOffset} className="z-[80]">
                <TooltipPrimitive.Popup
                    data-slot="tooltip-content"
                    className={cn(
                        "max-w-72 rounded-sm border border-border bg-popover px-3 py-2 text-xs leading-relaxed text-popover-foreground shadow-md",
                        className
                    )}
                    {...props}
                />
            </TooltipPrimitive.Positioner>
        </TooltipPrimitive.Portal>
    )
}

export {Tooltip, TooltipContent, TooltipTrigger}
