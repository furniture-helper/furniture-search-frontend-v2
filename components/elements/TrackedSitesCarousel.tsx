import TrackedSiteLogo from "@/components/elements/TrackedSiteLogo";

type TrackedSitesCarouselProps = {
    domains: string[];
};

export default function TrackedSitesCarousel({domains}: TrackedSitesCarouselProps) {
    if (domains.length === 0) {
        return null;
    }

    return (
        <section
            aria-label="Tracked sites"
            className="w-full overflow-hidden border-y border-border py-5"
        >
            <div
                className="site-logo-track flex w-max"
                style={{animationDuration: `${domains.length * 5}s`}}
            >
                {[false, true].map((isDuplicate) => (
                    <ul
                        key={String(isDuplicate)}
                        aria-hidden={isDuplicate}
                        className="flex shrink-0 items-center gap-0 pr-0"
                    >
                        {domains.map((domain, index) => (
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
