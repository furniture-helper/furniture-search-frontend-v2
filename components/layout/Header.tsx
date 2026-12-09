import Link from "next/link";
import FavouritesHeaderButton from "@/components/ui/favourites-header-button";

export default function Header() {

    return (
        <header className="flex items-center justify-between border-b-2 border-foreground/10 bg-background p-5">
            <Link href="/" className="text-lg font-bold" aria-label="wherecanibuythis.lk home">
                <span className="text-foreground">wherecanibuythis</span>
                <span className="text-accent">.lk</span>
            </Link>

            <FavouritesHeaderButton />
        </header>
    );
}