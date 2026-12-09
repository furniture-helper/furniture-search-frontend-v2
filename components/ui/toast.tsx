"use client";

import {createContext, useCallback, useContext, useEffect, useRef, useState} from "react";

type Toast = {
    id: number;
    message: string;
    variant: "success" | "error";
    isExiting: boolean;
}

type ToastContextValue = {
    showToast: (message: string, variant?: Toast["variant"]) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({children}: {children: React.ReactNode}) {
    const [toasts, setToasts] = useState<Toast[]>([]);
    const nextId = useRef(0);
    const timers = useRef(new Set<number>());

    useEffect(() => () => {
        timers.current.forEach(window.clearTimeout);
    }, []);

    const showToast = useCallback((message: string, variant: Toast["variant"] = "success") => {
        const id = nextId.current++;
        setToasts(current => [...current, {id, message, variant, isExiting: false}]);
        const dismissTimer = window.setTimeout(() => {
            setToasts(current => current.map(toast => (
                toast.id === id ? {...toast, isExiting: true} : toast
            )));
            const removeTimer = window.setTimeout(() => {
                setToasts(current => current.filter(toast => toast.id !== id));
                timers.current.delete(removeTimer);
            }, 300);
            timers.current.add(removeTimer);
            timers.current.delete(dismissTimer);
        }, 3000);
        timers.current.add(dismissTimer);
    }, []);

    return (
        <ToastContext.Provider value={{showToast}}>
            {children}
            <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2" aria-live="polite">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        role={toast.variant === "error" ? "alert" : "status"}
                        className={`max-w-sm rounded-none border border-border border-l-4 bg-card px-4 py-3 text-sm text-card-foreground shadow-xl ring-1 ring-foreground/5 ${
                            toast.variant === "error" ? "border-l-destructive" : "border-l-accent"
                        } ${
                            toast.isExiting
                                ? "animate-out fade-out slide-out-to-right-4 duration-300"
                                : "animate-in fade-in slide-in-from-right-4 duration-300"
                        }`}
                    >
                        {toast.message}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used within a ToastProvider");
    }

    return context;
}
