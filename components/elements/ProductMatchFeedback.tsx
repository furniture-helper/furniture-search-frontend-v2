"use client";

import {Button} from "@/components/ui/button";
import {useToast} from "@/components/ui/toast";
import {useDialog} from "@/components/ui/dialog-provider";
import Spinner from "@/components/ui/spinner";
import {useAuth} from "@/hooks/useAuth";
import {useMarkProductSimilarity} from "@/hooks/useMarkProductSimilarity";

type Props = {
    productUrl: string;
    sourceUrl: string;
}

const SIMILARITY_OPTIONS = [
    {label: "Exact same", similarity: 1},
    {label: "Same but different specs", similarity: 0.75},
    {label: "Similar", similarity: 0.5},
    {label: "Not similar", similarity: 0},
] as const;

export default function ProductMatchFeedback({productUrl, sourceUrl}: Props) {
    const {markSimilarity, isLoading} = useMarkProductSimilarity();
    const {showToast} = useToast();
    const {showDialog} = useDialog();
    const {isAuthenticated, role} = useAuth();
    const canProvideFeedback = isAuthenticated && role === "developer";

    const submitMark = async (label: string, similarity: number) => {
        const result = await markSimilarity({
            url1: sourceUrl,
            url2: productUrl,
            similarity,
        });
        if (result.success) {
            showToast(`Marked products as ${label.toLowerCase()}`);
        } else {
            showDialog({
                title: "Unable to mark product",
                description: result.error,
                variant: "error",
            });
        }
    };

    return (
        <div className="flex min-w-0 max-w-full flex-wrap items-center justify-start gap-1">
            {canProvideFeedback && (isLoading ? (
                <Spinner label="Saving feedback" className="min-h-0 w-5"/>
            ) : (
                SIMILARITY_OPTIONS.map(({label, similarity}) => (
                    <Button
                        key={label}
                        type="button"
                        variant="outline"
                        size="xs"
                        className="h-auto min-h-6 whitespace-normal px-1.5 py-1 text-[0.7rem] leading-tight"
                        onClick={() => submitMark(label, similarity)}
                    >
                        {label}
                    </Button>
                ))
            ))}
        </div>
    );
}
