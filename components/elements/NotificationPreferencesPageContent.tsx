"use client";

import {type FormEvent, useState} from "react";
import {LoaderCircleIcon} from "lucide-react";
import {Button} from "@/components/ui/button";
import LoginLink from "@/components/ui/login-link";
import {Label} from "@/components/ui/label";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import Spinner from "@/components/ui/spinner";
import DigestNotificationTooltip from "@/components/elements/DigestNotificationTooltip";
import {useAuth} from "@/hooks/useAuth";
import {
    DIGEST_PREFERENCES,
    type DigestPreference,
    isDigestPreference,
    useDigestPreference,
} from "@/hooks/useDigestPreference";
import {useDialog} from "@/components/ui/dialog-provider";

const PREFERENCE_LABELS: Record<DigestPreference, string> = {
    daily: "Daily",
    weekly: "Weekly",
    monthly: "Monthly",
    none: "No digest emails",
};

export default function NotificationPreferencesPageContent({
                                                               authFrontendUri,
                                                           }: {
    authFrontendUri: string;
}) {
    const {status: authStatus, error: authError} = useAuth();
    const {
        preference,
        isLoading,
        error,
        refreshPreference,
        savePreference,
    } = useDigestPreference();
    const {showDialog} = useDialog();
    const [selectedPreference, setSelectedPreference] = useState<DigestPreference | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const currentSelection = selectedPreference ?? preference;

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!currentSelection) return;

        setIsSaving(true);
        try {
            await savePreference(currentSelection);
            showDialog({
                title: "Digest preference updated",
                description: `Your digest email preference is now set to ${PREFERENCE_LABELS[currentSelection].toLowerCase()}.`,
                variant: "success",
                actionLabel: "Close",
            });
        } catch (cause) {
            showDialog({
                title: "Unable to update digest preference",
                description: cause instanceof Error ? cause.message : "Please try again.",
                variant: "error",
                actionLabel: "Close",
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <section className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:py-14">
            <h1 className="font-serif text-3xl">Notification preferences</h1>

            {authStatus === "loading" ? (
                <Spinner label="Checking your sign-in status" className="min-h-48"/>
            ) : authStatus === "error" ? (
                <p role="alert"
                   className="mt-8 border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                    {authError ?? "Unable to verify your sign-in status. Please refresh the page and try again."}
                </p>
            ) : authStatus === "unauthenticated" ? (
                <div
                    className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-accent/20 bg-accent/5 p-4 text-sm">
                    <p>You are not logged in. To manage your digest preferences, please log in.</p>
                    <LoginLink
                        authFrontendUri={authFrontendUri}
                        className="h-9 rounded-none border-accent/30 bg-background text-accent hover:bg-accent/5"
                    >
                        Log in
                    </LoginLink>
                </div>
            ) : isLoading ? (
                <Spinner label="Loading notification preferences" className="min-h-48"/>
            ) : error && !preference ? (
                <div className="mt-8 border border-destructive/30 bg-destructive/5 p-4 text-sm">
                    <p role="alert" className="text-destructive">{error}</p>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => void refreshPreference()}
                        disabled={isLoading}
                        className="mt-4 cursor-pointer rounded-none"
                    >
                        Retry
                    </Button>
                </div>
            ) : preference ? (
                <form onSubmit={handleSubmit} className="mt-8 max-w-md space-y-5">
                    <div className="space-y-2">
                        <div className="flex items-center gap-0">
                            <Label id="digest-preference-label" className="text-sm font-medium">
                                Digest email frequency
                            </Label>
                            <DigestNotificationTooltip/>
                        </div>
                        <Select
                            value={currentSelection ?? preference}
                            onValueChange={(value) => {
                                if (isDigestPreference(value)) {
                                    setSelectedPreference(value);
                                }
                            }}
                        >
                            <SelectTrigger
                                aria-labelledby="digest-preference-label"
                                className="h-10 w-full rounded-none bg-background"
                            >
                                <SelectValue>
                                    {(value: unknown) => (
                                        isDigestPreference(value) ? PREFERENCE_LABELS[value] : ""
                                    )}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent className="rounded-none">
                                {DIGEST_PREFERENCES.map((digestPreference) => (
                                    <SelectItem key={digestPreference} value={digestPreference}
                                                className="rounded-none">
                                        {PREFERENCE_LABELS[digestPreference]}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <Button
                        type="submit"
                        disabled={isSaving || isLoading || !currentSelection}
                        className="h-9 cursor-pointer rounded-none bg-accent px-4 text-accent-foreground hover:bg-accent/80"
                    >
                        {isSaving ? (
                            <>
                                <LoaderCircleIcon aria-hidden="true" className="size-4 animate-spin"/>
                                Saving...
                            </>
                        ) : "Save preferences"}
                    </Button>
                </form>
            ) : null}
        </section>
    );
}
