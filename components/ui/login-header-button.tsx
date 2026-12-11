"use client";

import type {MouseEvent} from "react";
import Link from "next/link";
import {buttonVariants} from "@/components/ui/button";
import {useAuth} from "@/hooks/useAuth";

type LoginHeaderButtonProps = {
    authFrontendUri: string;
};

export default function LoginHeaderButton({authFrontendUri}: LoginHeaderButtonProps) {
    const {isAuthenticated} = useAuth();

    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        const loginUrl = new URL(authFrontendUri, window.location.href);
        loginUrl.searchParams.set("redirect_uri", window.location.href);
        window.location.assign(loginUrl.toString());
    };

    if (isAuthenticated) return null;

    return (
        <Link
            href={authFrontendUri}
            onClick={handleClick}
            className={buttonVariants({variant: "outline"})}
        >
            Login
        </Link>
    );
}
