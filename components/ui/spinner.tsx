import {LoaderCircleIcon} from "lucide-react";

type Props = {
    label: string;
    className?: string;
}

export default function Spinner({label, className = ""}: Props) {
    return (
        <div role="status" aria-label={label}
             className={`flex min-h-16 w-full items-center justify-center text-foreground/60 ${className}`}>
            <LoaderCircleIcon aria-hidden="true" className="size-5 shrink-0 animate-spin"/>
        </div>
    );
}
