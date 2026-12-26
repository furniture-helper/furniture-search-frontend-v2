"use client";

import {useAuth} from "@/hooks/useAuth";
import LoginLink from "@/components/ui/login-link";

type LoginHeaderButtonProps = {
    authFrontendUri: string;
};

export default function LoginHeaderButton({authFrontendUri}: LoginHeaderButtonProps) {
    const {isAuthenticated} = useAuth();

    if (isAuthenticated) return null;

    return <LoginLink authFrontendUri={authFrontendUri}>Login</LoginLink>;
}
