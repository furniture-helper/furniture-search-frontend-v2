"use client";

import {useState} from "react";
import {Pencil, X} from "lucide-react";
import {Dialog as DialogPrimitive} from "@base-ui/react/dialog";
import {Button} from "@/components/ui/button";
import {Dialog, DialogBackdrop, DialogPortal, DialogTitle} from "@/components/ui/dialog";
import ProductCorrectionForm from "@/components/elements/ProductCorrectionForm";
import ProductCorrectionPagePreviews from "@/components/elements/ProductCorrectionPagePreviews";
import {useToast} from "@/components/ui/toast";
import {useAuth} from "@/hooks/useAuth";
import {useProductCorrectionPages} from "@/hooks/useProductCorrectionPages";
import {useSubmitProductCorrection} from "@/hooks/useSubmitProductCorrection";
import type {Product} from "@/types/ProductTypes";
import type {ProductCorrectionFields} from "@/types/ProductCorrectionTypes";

export default function ProductCorrectionDrawer({product}: {product: Product}) {
    const {isAuthenticated, role} = useAuth();
    const {showToast} = useToast();
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const pages = useProductCorrectionPages(product.url);
    const submission = useSubmitProductCorrection();

    const setDrawerOpen = (open: boolean) => {
        if (!open) {
            pages.cancel();
        }
        setIsDrawerOpen(open);
    };

    const openDrawer = () => {
        submission.clearError();
        pages.loadPages();
        setDrawerOpen(true);
    };

    const submitCorrection = async (fields: ProductCorrectionFields) => {
        const wasSubmitted = await submission.submit({
            ...fields,
            url: product.url,
        });
        if (wasSubmitted) {
            showToast("Product correction submitted");
            setDrawerOpen(false);
        }
    };

    if (!isAuthenticated || role !== "developer") {
        return null;
    }

    return (
        <>
            <Button
                type="button"
                variant="default"
                aria-haspopup="dialog"
                aria-expanded={isDrawerOpen}
                onClick={openDrawer}
                className="fixed right-0 top-1/2 z-40 flex min-h-36 -translate-y-1/2 flex-col gap-3 rounded-none border border-r-0 border-accent bg-accent px-2 py-4 text-accent-foreground shadow-md hover:bg-accent/85"
            >
                <Pencil aria-hidden="true" className="size-4"/>
                <span className="[writing-mode:vertical-rl] rotate-180 text-xs font-semibold tracking-wide">
                    Correct product
                </span>
            </Button>

            <Dialog open={isDrawerOpen} onOpenChange={setDrawerOpen}>
                <DialogPortal>
                    <DialogBackdrop className="z-[60]"/>
                    <DialogPrimitive.Popup
                        className="fixed inset-y-0 right-0 z-[60] flex h-[100dvh] w-screen max-w-none translate-x-full flex-col overflow-y-auto bg-background text-foreground outline-none transition-transform duration-300 ease-out data-open:translate-x-0 data-closed:translate-x-full motion-reduce:transition-none"
                    >
                        <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-border bg-background px-4 py-3 sm:px-6">
                            <div className="min-w-0">
                                <DialogTitle className="font-serif text-lg font-normal tracking-normal">
                                    Correct product data
                                </DialogTitle>
                                <p className="truncate text-sm text-muted-foreground">{product.url}</p>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                aria-label="Close correction drawer"
                                onClick={() => setDrawerOpen(false)}
                                className="rounded-none"
                            >
                                <X aria-hidden="true"/>
                            </Button>
                        </header>

                        <div className="flex flex-col gap-6 p-4 sm:p-6">
                            <ProductCorrectionForm
                                product={product}
                                isSubmitting={submission.isSubmitting}
                                submitError={submission.error}
                                onSubmit={submitCorrection}
                            />
                            <ProductCorrectionPagePreviews
                                sourcePage={pages.sourcePage}
                                minimizedPage={pages.minimizedPage}
                            />
                        </div>
                    </DialogPrimitive.Popup>
                </DialogPortal>
            </Dialog>
        </>
    );
}
