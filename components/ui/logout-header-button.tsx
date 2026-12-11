"use client";

import {useRouter} from "next/navigation";
import {buttonVariants} from "@/components/ui/button";
import {useToast} from "@/components/ui/toast";
import {useAuth} from "@/hooks/useAuth";

export default function LogoutHeaderButton() {
    const router = useRouter();
    const {showToast} = useToast();
    const {isAuthenticated, isLoggingOut, logout} = useAuth();

    const handleLogout = async () => {
        try {
            await logout();
        } catch (cause) {
            showToast(cause instanceof Error ? cause.message : "Logout request failed.", "error");
        }

        router.replace("/");
    };

    if (!isAuthenticated) return null;

    return (
        <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className={buttonVariants({variant: "outline"})}
        >
            {isLoggingOut ? "Logging out..." : "Logout"}
        </button>
    );
}
