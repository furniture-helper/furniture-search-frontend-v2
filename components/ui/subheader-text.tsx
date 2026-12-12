import type {ComponentProps} from "react";
import {cn} from "cn";

type Props = ComponentProps<"h2">;

export default function SubheaderText({className, ...props}: Props) {
    return <h2 {...props} className={cn("font-serif text-lg", className)}/>;
}
