import type {Metadata} from "next";
import NotificationPreferencesPageContent from "@/components/elements/NotificationPreferencesPageContent";

export const metadata: Metadata = {
    title: "Notification preferences | wherecanibuythis.lk",
    description: "Manage your digest email preferences for favourite products.",
    robots: {
        index: false,
        follow: false,
    },
};

export default function NotificationPreferencesPage() {
    return (
        <NotificationPreferencesPageContent authFrontendUri={process.env.AUTH_FRONTEND_URI!}/>
    );
}
