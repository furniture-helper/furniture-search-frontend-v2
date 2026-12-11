import Image from "next/image";
import Link from "next/link";
import FavouritesHeaderButton from "@/components/ui/favourites-header-button";
import LoginHeaderButton from "@/components/ui/login-header-button";
import LogoutHeaderButton from "@/components/ui/logout-header-button";

export default function Header() {
    return (
        <header className="flex items-center justify-between border-b-2 border-foreground/10 bg-background p-5">
            <Link href="/" className="flex items-center text-lg font-bold" aria-label="wherecanibuythis.lk home">
                <Image
                    src="/assets/wherecanibuythis.lk.png"
                    alt=""
                    width={72}
                    height={72}
                    className="size-12 object-contain mr-1"
                />
                <span className="text-foreground">wherecanibuythis</span>
                <span className="text-accent">.lk</span>
            </Link>

            <div className="flex items-center gap-2">
                <FavouritesHeaderButton/>
                <LoginHeaderButton authFrontendUri={process.env.AUTH_FRONTEND_URI!}/>
                <LogoutHeaderButton/>
            </div>
        </header>
    );
}