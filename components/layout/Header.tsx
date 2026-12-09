import Image from "next/image";
import Link from "next/link";
import FavouritesHeaderButton from "@/components/ui/favourites-header-button";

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

            <FavouritesHeaderButton/>
        </header>
    );
}