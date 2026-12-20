"use client"

import {createContext, type ReactNode, useCallback, useContext, useState} from "react"
import {CheckCircle2, CircleAlert} from "lucide-react"
import {
    Dialog,
    DialogBackdrop,
    DialogClose,
    DialogDescription,
    DialogPopup,
    DialogPortal,
    DialogTitle,
} from "@/components/ui/dialog"

export type DialogVariant = "success" | "error"

export type DialogOptions = {
    title: string
    description: ReactNode
    variant: DialogVariant
    actionLabel?: string
}

type DialogContextValue = {
    showDialog: (options: DialogOptions) => void
    closeDialog: () => void
}

const DialogContext = createContext<DialogContextValue | null>(null)

export function DialogProvider({children}: { children: React.ReactNode }) {
    const [dialog, setDialog] = useState<DialogOptions | null>(null)

    const showDialog = useCallback((options: DialogOptions) => {
        setDialog(options)
    }, [])

    const closeDialog = useCallback(() => {
        setDialog(null)
    }, [])

    const isSuccess = dialog?.variant === "success"
    const StatusIcon = isSuccess ? CheckCircle2 : CircleAlert

    return (
        <DialogContext.Provider value={{showDialog, closeDialog}}>
            {children}
            <Dialog
                open={dialog !== null}
                onOpenChange={(open) => {
                    if (!open) closeDialog()
                }}
            >
                {dialog && (
                    <DialogPortal>
                        <DialogBackdrop/>
                        <DialogPopup>
                            <div className="flex items-start gap-4">
                                <span
                                    aria-hidden="true"
                                    className={`mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-none ${
                                        isSuccess
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "bg-rose-50 text-rose-700"
                                    }`}
                                >
                                    <StatusIcon className="size-5"/>
                                </span>
                                <div className="min-w-0 space-y-2">
                                    <DialogTitle>{dialog.title}</DialogTitle>
                                    <DialogDescription>{dialog.description}</DialogDescription>
                                </div>
                            </div>
                            <div className="flex justify-end border-t border-border pt-5">
                                <DialogClose
                                    className={`w-full sm:w-auto focus-visible:ring-offset-card ${
                                        isSuccess
                                            ? "bg-emerald-700 hover:bg-emerald-800 focus-visible:ring-emerald-700"
                                            : "bg-rose-700 hover:bg-rose-800 focus-visible:ring-rose-700"
                                    }`}
                                >
                                    {dialog.actionLabel ?? "OK"}
                                </DialogClose>
                            </div>
                        </DialogPopup>
                    </DialogPortal>
                )}
            </Dialog>
        </DialogContext.Provider>
    )
}

export function useDialog() {
    const context = useContext(DialogContext)
    if (!context) {
        throw new Error("useDialog must be used within a DialogProvider")
    }

    return context
}
