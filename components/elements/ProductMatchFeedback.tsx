"use client";

import {ThumbsDownButton, ThumbsUpButton} from "@/components/ui/matching-feedback-buttons";
import {useToast} from "@/components/ui/toast";
import {useDialog} from "@/components/ui/dialog-provider";
import Spinner from "@/components/ui/spinner";
import {useAuth} from "@/hooks/useAuth";
import {useMarkMatching} from "@/hooks/useMarkMatching";

type Props = {
    productUrl: string;
    sourceUrl: string;
}

export default function ProductMatchFeedback({productUrl, sourceUrl}: Props) {
    const {markMatching, isLoading} = useMarkMatching();
    const {showToast} = useToast();
    const {showDialog} = useDialog();
    const {isAuthenticated, role} = useAuth();
    const canProvideFeedback = isAuthenticated && role === "developer";

    const submitMark = async (isMatching: boolean) => {
        const result = await markMatching({
            url1: sourceUrl,
            url2: productUrl,
            isMatching,
        });
        if (result.success) {
            showToast(isMatching ? "Marked products as similar" : "Marked products as not similar");
        } else {
            showDialog({
                title: "Unable to mark product",
                description: result.error,
                variant: "error",
            });
        }
    };

    return (
        <div className="flex h-9 shrink-0 items-center justify-center">
            {canProvideFeedback && (isLoading ? (
                <Spinner label="Saving feedback" className="min-h-0 w-5"/>
            ) : (
                <div className="flex gap-1">
                    <ThumbsUpButton onClick={() => submitMark(true)}/>
                    <ThumbsDownButton onClick={() => submitMark(false)}/>
                </div>
            ))}
        </div>
    );
}
