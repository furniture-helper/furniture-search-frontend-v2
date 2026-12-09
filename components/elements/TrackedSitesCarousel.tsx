"use client";

import {useMemo, useSyncExternalStore} from "react";
import TrackedSiteLogo from "@/components/elements/TrackedSiteLogo";

type TrackedSitesCarouselProps = {
    domains: string[];
};

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function shuffle<T>(items: T[]): T[] {
    const shuffled = [...items];

    for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
    }

    return shuffled;
}

export default function TrackedSitesCarousel({domains}: TrackedSitesCarouselProps) {
    const isHydrated = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
    const shuffledDomains = useMemo(
        () => isHydrated ? shuffle(domains) : [],
        [domains, isHydrated],
    );

    if (shuffledDomains.length === 0) {
        return null;
    }

    return (
        <section
            aria-label="Tracked sites"
            className="w-full overflow-hidden border-y border-border py-5"
        >
            <div
                className="site-logo-track flex w-max"
                style={{animationDuration: `${shuffledDomains.length * 5}s`}}
            >
                {[false, true].map((isDuplicate) => (
                    <ul
                        key={String(isDuplicate)}
                        aria-hidden={isDuplicate}
                        className="flex shrink-0 items-center gap-0 pr-0"
                    >
                        {shuffledDomains.map((domain, index) => (
                            <li
                                key={`${domain}-${index}`}
                                className="flex w-40 flex-col items-center justify-center gap-1"
                            >
                                <TrackedSiteLogo domain={domain}/>
                                <span className="max-w-full truncate text-xs text-foreground/70">
                                    {domain}
                                </span>
                            </li>
                        ))}
                    </ul>
                ))}
            </div>
        </section>
    );
}
