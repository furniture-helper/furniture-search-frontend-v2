"use client";

import type {MouseEvent, ReactNode} from "react";
import Link from "next/link";
import {buttonVariants} from "@/components/ui/button";

type LoginLinkProps = {
    authFrontendUri: string;
    children: ReactNode;
    className?: string;
};

export default function LoginLink({authFrontendUri, children, className}: LoginLinkProps) {
    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        const loginUrl = new URL(authFrontendUri, window.location.href);
        loginUrl.searchParams.set("redirect_uri", window.location.href);
        window.location.assign(loginUrl.toString());
    };

    return (
        <Link
            href={authFrontendUri}
            onClick={handleClick}
            className={buttonVariants({variant: "outline", className})}
        >
            {children}
        </Link>
    );
}
