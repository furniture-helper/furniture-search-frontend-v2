"use client";

import {useRouter} from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {useState} from "react";
import {UserRound} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {useToast} from "@/components/ui/toast";
import {useAuth} from "@/hooks/useAuth";

export default function ProfileMenu() {
    const router = useRouter();
    const {showToast} = useToast();
    const {isAuthenticated, isLoggingOut, givenName, picture, logout} = useAuth();
    const [failedPicture, setFailedPicture] = useState<string | null>(null);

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
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label="Open profile menu"
                disabled={isLoggingOut}
                className="ml-2 flex size-9 items-center justify-center overflow-hidden rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
            >
                {picture && failedPicture !== picture ? (
                    <Image
                        src={picture}
                        alt=""
                        width={36}
                        height={36}
                        className="size-full rounded-full object-cover"
                        onError={() => setFailedPicture(picture)}
                    />
                ) : (
                    <UserRound size={20} aria-hidden="true"/>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                className="w-56 rounded-none border border-border shadow-sm"
            >
                <DropdownMenuGroup>
                    <DropdownMenuLabel className="px-3 py-2 text-sm font-bold text-foreground">
                        Hello{givenName ? " " : ""}
                        {givenName && <span className="text-accent">{givenName}</span>}
                    </DropdownMenuLabel>
                    <DropdownMenuItem
                        render={<Link href="/favourites"/>}
                        className="cursor-pointer rounded-none px-3 py-2"
                    >
                        See my favourites
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        render={<Link href="/notifications/preferences"/>}
                        className="cursor-pointer rounded-none px-3 py-2"
                    >
                        Notification preferences
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="cursor-pointer rounded-none px-3 py-2"
                    >
                        {isLoggingOut ? "Logging out..." : "Log out"}
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
