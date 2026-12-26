import {CodeXmlIcon} from "lucide-react";
import Link from "next/link";
import NotificationPreferencesFooterLink from "@/components/layout/NotificationPreferencesFooterLink";

export default function Footer() {
    return (
        <div
            className="flex flex-row bg-accent-2 text-sm font-bold p-5 text-accent-foreground justify-between items-center">
            <div className="flex flex-col gap-6">
                <span>wherecanibuythis.lk</span>
                <div className="flex flex-col gap-3">
                    <Link href="/tracked-sites" className="text-xs font-light hover:underline hover:underline-offset-4">
                        See tracked sites
                    </Link>
                    <NotificationPreferencesFooterLink/>
                    <Link href="/sitemap.xml" className="text-xs font-light hover:underline hover:underline-offset-4">
                        Sitemap
                    </Link>
                </div>
                <span className="text-xs font-light">Made in Sri Lanka with 💛</span>
            </div>

            <div>
                <Link
                    href="https://github.com/furniture-helper"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="wherecanibuythis.lk repositories on GitHub"
                >
                    <CodeXmlIcon className="inline-block mr-2" size={16} aria-hidden="true"/>
                </Link>
            </div>
        </div>

    )
}