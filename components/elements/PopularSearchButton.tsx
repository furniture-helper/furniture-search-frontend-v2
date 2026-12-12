import Link from "next/link";
import {Button} from "@/components/ui/button";
import {sanitizeTextForUrl} from "@/utils/text-utils";

type Props = {
    searchTerm: string;
};

export default function PopularSearchButton({searchTerm}: Props) {
    const slug = sanitizeTextForUrl(searchTerm) || encodeURIComponent(searchTerm);
    const searchParams = new URLSearchParams({q: searchTerm});

    return (
        <Button
            variant="outline"
            nativeButton={false}
            role="link"
            render={<Link href={`/search/${slug}?${searchParams.toString()}`}/>}
            className="rounded-none border-border/70 bg-background text-muted-foreground hover:bg-background hover:text-muted-foreground"
        >
            {searchTerm}
        </Button>
    );
}
