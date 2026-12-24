import type {Metadata} from "next";
import {Cormorant_Garamond, Geist, Geist_Mono} from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import {ToastProvider} from "@/components/ui/toast";
import {DialogProvider} from "@/components/ui/dialog-provider";
import {FavouritesProvider} from "@/hooks/useFavourites";
import {AuthProvider} from "@/hooks/useAuth";
import GoogleTagManager from "@/components/analytics/GoogleTagManager";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

const cormorantGaramond = Cormorant_Garamond({
    variable: "--font-cormorant-garamond",
    weight: ["300", "400", "500", "600", "700"],
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Where can I buy this in Sri Lanka?",
    description: "Price history tracking and cross-site product matching for Sri Lankan retailers",
};

export default function RootLayout({children}: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} ${cormorantGaramond.variable} h-full antialiased`}
        >
        <body className="min-h-screen flex flex-col bg-background font-sans">
        <GoogleTagManager/>
        <DialogProvider>
            <ToastProvider>
                <AuthProvider
                    tokenEndpoint={process.env.AUTH_TOKEN_ENDPOINT}
                    logoutEndpoint={process.env.AUTH_LOGOUT_ENDPOINT}
                >
                    <FavouritesProvider>
                        <Header/>
                        <main className="flex min-h-[calc(100vh-72px)] flex-col">
                            {children}
                        </main>
                        <Footer/>
                    </FavouritesProvider>
                </AuthProvider>
            </ToastProvider>
        </DialogProvider>
        </body>
        </html>
    );
}
