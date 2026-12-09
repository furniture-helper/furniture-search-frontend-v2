"use client";

import Image from "next/image";
import {useState} from "react";

function getLogoPath(domain: string): string {
    try {
        const url = new URL(domain.includes("://") ? domain : `https://${domain}`);
        const hostname = url.hostname.replace(/^www\./i, "").toLowerCase();
        return `/assets/logos/${hostname}.png`;
    } catch {
        const hostname = domain.split(/[/?#]/, 1)[0].replace(/^www\./i, "").toLowerCase();
        return `/assets/logos/${hostname}.png`;
    }
}

export default function TrackedSiteLogo({domain}: {domain: string}) {
    const [hasError, setHasError] = useState(false);

    if (hasError) {
        return <span className="text-sm font-medium text-foreground/70">{domain}</span>;
    }

    return (
        <Image
            src={getLogoPath(domain)}
            alt={`${domain} logo`}
            width={160}
            height={64}
            className="h-16 w-40 rounded-md object-contain"
            onError={() => setHasError(true)}
        />
    );
}
