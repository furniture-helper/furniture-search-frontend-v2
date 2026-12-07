"use client";

import {createContext, useCallback, useContext, useRef, useState} from "react";

type Toast = {
    id: number;
    message: string;
    variant: "success" | "error";
}

type ToastContextValue = {
    showToast: (message: string, variant?: Toast["variant"]) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({children}: {children: React.ReactNode}) {
    const [toasts, setToasts] = useState<Toast[]>([]);
    const nextId = useRef(0);

    const showToast = useCallback((message: string, variant: Toast["variant"] = "success") => {
        const id = nextId.current++;
        setToasts(current => [...current, {id, message, variant}]);
        window.setTimeout(() => {
            setToasts(current => current.filter(toast => toast.id !== id));
        }, 3000);
    }, []);

    return (
        <ToastContext.Provider value={{showToast}}>
            {children}
            <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2" aria-live="polite">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        role={toast.variant === "error" ? "alert" : "status"}
                        className={`rounded-md px-4 py-3 text-sm text-white shadow-lg ${
                            toast.variant === "error" ? "bg-red-600" : "bg-green-700"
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
