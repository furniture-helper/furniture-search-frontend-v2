"use client";

import Link from "next/link";
import {useAuth} from "@/hooks/useAuth";

export default function NotificationPreferencesFooterLink() {
    const {isAuthenticated} = useAuth();

    if (!isAuthenticated) return null;

    return (
        <Link
            href="/notifications/preferences"
            className="text-xs font-light hover:underline hover:underline-offset-4"
        >
            Notification preferences
        </Link>
    );
}
