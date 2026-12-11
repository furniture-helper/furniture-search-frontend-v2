"use client";

import {createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode} from "react";
import {useRouter} from "next/navigation";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "error";

type AuthContextValue = {
    status: AuthStatus;
    isAuthenticated: boolean;
    accessToken: string | null;
    email: string | null;
    role: string | null;
    error: string | null;
    isLoggingOut: boolean;
    logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AccessTokenResponse = {
    access_token: string;
};

function isAccessTokenResponse(value: unknown): value is AccessTokenResponse {
    return typeof value === "object"
        && value !== null
        && "access_token" in value
        && typeof value.access_token === "string"
        && value.access_token.trim().length > 0;
}

// Decoded claims are for client-side UI only; the API must enforce authorization.
function getJwtClaims(token: string): {email: string | null; role: string | null} {
    try {
        const payloadPart = token.split(".")[1];
        if (!payloadPart) return {email: null, role: null};

        const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
        const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
        const binaryPayload = atob(paddedBase64);
        const payloadBytes = Uint8Array.from(binaryPayload, (character) => character.charCodeAt(0));
        const payload: unknown = JSON.parse(new TextDecoder().decode(payloadBytes));
        if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
            return {email: null, role: null};
        }

        const claims = payload as Record<string, unknown>;
        return {
            email: typeof claims.email === "string" && claims.email.trim() ? claims.email : null,
            role: typeof claims.role === "string" && claims.role.trim() ? claims.role : null,
        };
    } catch {
        return {email: null, role: null};
    }
}

export function AuthProvider({
    children,
    tokenEndpoint,
    logoutEndpoint,
}: {
    children: ReactNode;
    tokenEndpoint: string | undefined;
    logoutEndpoint: string | undefined;
}) {
    const router = useRouter();
    const [status, setStatus] = useState<AuthStatus>("loading");
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [email, setEmail] = useState<string | null>(null);
    const [role, setRole] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const refreshControllerRef = useRef<AbortController | null>(null);
    const authChannelRef = useRef<BroadcastChannel | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        refreshControllerRef.current = controller;

        if (typeof BroadcastChannel !== "undefined") {
            const channel = new BroadcastChannel("auth_sync");
            authChannelRef.current = channel;
            channel.onmessage = (event: MessageEvent<unknown>) => {
                if (event.data !== "LOGOUT") return;

                controller.abort();
                setAccessToken(null);
                setEmail(null);
                setRole(null);
                setStatus("unauthenticated");
                setError(null);
                router.replace("/");
            };
        }

        const refreshSession = async () => {
            setStatus("loading");
            setAccessToken(null);
            setEmail(null);
            setRole(null);
            setError(null);

            if (!tokenEndpoint) {
                setStatus("error");
                setError("AUTH_TOKEN_ENDPOINT is not configured.");
                return;
            }

            try {
                const response = await fetch(tokenEndpoint, {
                    method: "POST",
                    credentials: "include",
                    signal: controller.signal,
                });

                if (response.status === 401) {
                    setStatus("unauthenticated");
                    return;
                }

                if (!response.ok) {
                    setStatus("error");
                    setError(`Session refresh failed with status ${response.status}.`);
                    return;
                }

                const payload: unknown = await response.json();
                if (controller.signal.aborted) return;
                if (!isAccessTokenResponse(payload)) {
                    setStatus("error");
                    setError("Session refresh returned an invalid access token response.");
                    return;
                }

                const claims = getJwtClaims(payload.access_token);
                setAccessToken(payload.access_token);
                setEmail(claims.email);
                setRole(claims.role);
                setStatus("authenticated");
            } catch (cause) {
                if (controller.signal.aborted) return;

                setStatus("error");
                setError(cause instanceof Error ? cause.message : "Session refresh failed.");
            }
        };

        void refreshSession();

        return () => {
            controller.abort();
            if (refreshControllerRef.current === controller) {
                refreshControllerRef.current = null;
            }
            authChannelRef.current?.close();
            authChannelRef.current = null;
        };
    }, [router, tokenEndpoint]);

    const logout = useCallback(async () => {
        setIsLoggingOut(true);
        setError(null);
        refreshControllerRef.current?.abort();

        let requestError: Error | null = null;
        try {
            if (!logoutEndpoint) {
                throw new Error("AUTH_LOGOUT_ENDPOINT is not configured.");
            }

            const response = await fetch(logoutEndpoint, {
                method: "POST",
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error(`Logout failed with status ${response.status}.`);
            }
        } catch (cause) {
            requestError = cause instanceof Error ? cause : new Error("Logout request failed.");
            setError(requestError.message);
        } finally {
            setAccessToken(null);
            setEmail(null);
            setRole(null);
            setStatus("unauthenticated");
            setIsLoggingOut(false);
            authChannelRef.current?.postMessage("LOGOUT");
        }

        if (requestError) throw requestError;
    }, [logoutEndpoint]);

    return (
        <AuthContext.Provider value={{
            status,
            isAuthenticated: status === "authenticated",
            accessToken,
            email,
            role,
            error,
            isLoggingOut,
            logout,
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
