"use client"

import {Dialog as DialogPrimitive} from "@base-ui/react/dialog"
import {cn} from "cn"

function Dialog({...props}: DialogPrimitive.Root.Props) {
    return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogPortal({...props}: DialogPrimitive.Portal.Props) {
    return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogBackdrop({
    className,
    ...props
}: DialogPrimitive.Backdrop.Props) {
    return (
        <DialogPrimitive.Backdrop
            data-slot="dialog-backdrop"
            className={cn(
                "fixed left-0 top-0 z-50 h-[100dvh] w-screen bg-slate-950/35 backdrop-blur-[2px] data-open:animate-in data-open:fade-in data-closed:animate-out data-closed:fade-out motion-reduce:animate-none",
                className,
            )}
            {...props}
        />
    )
}

function DialogPopup({
    className,
    ...props
}: DialogPrimitive.Popup.Props) {
    return (
        <DialogPrimitive.Popup
            data-slot="dialog-popup"
            className={cn(
                "fixed left-1/2 top-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-6 overflow-y-auto rounded-none border border-border bg-card p-6 text-card-foreground shadow-lg outline-none data-open:animate-in data-open:fade-in data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out data-closed:zoom-out-95 motion-reduce:animate-none sm:p-8",
                className,
            )}
            {...props}
        />
    )
}

function DialogTitle({
    className,
    ...props
}: DialogPrimitive.Title.Props) {
    return (
        <DialogPrimitive.Title
            data-slot="dialog-title"
            className={cn("text-xl font-semibold tracking-tight text-foreground", className)}
            {...props}
        />
    )
}

function DialogDescription({
    className,
    ...props
}: DialogPrimitive.Description.Props) {
    return (
        <DialogPrimitive.Description
            data-slot="dialog-description"
            className={cn("text-sm leading-6 text-muted-foreground", className)}
            {...props}
        />
    )
}

function DialogClose({
    className,
    ...props
}: DialogPrimitive.Close.Props) {
    return (
        <DialogPrimitive.Close
            data-slot="dialog-close"
            className={cn(
                "inline-flex min-h-10 items-center justify-center rounded-none px-5 py-2 text-sm font-medium text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
                className,
            )}
            {...props}
        />
    )
}

export {
    Dialog,
    DialogBackdrop,
    DialogClose,
    DialogDescription,
    DialogPopup,
    DialogPortal,
    DialogTitle,
}
