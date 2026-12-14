import {Suspense} from "react";
import Link from "next/link";
import PriceDropList from "@/components/elements/PriceDropList";
import Spinner from "@/components/ui/spinner";
import SubheaderText from "@/components/ui/subheader-text";
import {Button} from "@/components/ui/button";

type Props = {
    limit: number;
};

export default function AbsolutePriceDrops({limit}: Props) {
    return (
        <section aria-labelledby="absolute-price-drops-heading" className="w-full min-w-0 md:flex-1">
            <div className="mb-3 flex items-center justify-between gap-3">
                <SubheaderText id="absolute-price-drops-heading">
                    Absolute Price Drops
                </SubheaderText>
                <Button
                    variant="outline"
                    nativeButton={false}
                    role="link"
                    render={<Link href="/price-drops/absolute"/>}
                    className="rounded-none border-border/70 bg-background text-muted-foreground hover:bg-background hover:text-muted-foreground"
                >
                    See more
                </Button>
            </div>
            <Suspense fallback={<Spinner label="Loading absolute price drops" className="min-h-32"/>}>
                <PriceDropList type="absolute" limit={limit}/>
            </Suspense>
        </section>
    );
}
