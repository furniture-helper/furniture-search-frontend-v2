"use client"

import {InputGroup, InputGroupAddon, InputGroupInput} from "@/components/ui/input-group"
import {ArrowRightIcon, SearchIcon} from "lucide-react"
import {Button} from "@/components/ui/button"
import {useState} from "react"
import {useRouter} from "next/navigation"
import {sanitizeTextForUrl} from "@/utils/text-utils";
import {normalizeProductUrlInput} from "@/utils/url-utils";

export type Props = {
    searchQuery?: string
}

export default function PrimarySearchBar(props: Props) {
    const [searchQuery, setSearchQuery] = useState(props.searchQuery || "")
    const router = useRouter()

    function handleSearch() {
        const query = searchQuery.trim()
        if (!query) {
            return
        }

        const productUrl = normalizeProductUrlInput(query)
        if (productUrl) {
            router.push(`/product?url=${encodeURIComponent(productUrl)}`)
            return
        }

        const slug = sanitizeTextForUrl(query) || encodeURIComponent(query)
        const searchParams = new URLSearchParams({q: query})
        router.push(`/search/${slug}?${searchParams.toString()}`)
    }

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault()
                handleSearch()
            }}
            className="w-full"
        >
            <InputGroup
                className="bg-foreground-accent has-[[data-slot=input-group-control]:focus]:bg-background has-[[data-slot=input-group-control]:focus]:border-accent rounded-none py-7 px-2 border focus:outline-none focus:shadow-none focus-visible:ring-0 has-[[data-slot=input-group-control]:focus-visible]:ring-0">

                <InputGroupInput
                    className="focus:bg-transparent focus:outline-none focus:shadow-none focus-visible:ring-0 focus-visible:border-transparent"
                    placeholder="Product name or URL"
                    aria-label="Product name or URL"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />

                <InputGroupAddon align="inline-start">
                    <SearchIcon className="mr-2"/>
                </InputGroupAddon>

                <InputGroupAddon align="inline-end">
                    <Button type="submit" variant="default" disabled={!searchQuery.trim()}
                            aria-label="Search products"
                            className="rounded-none bg-accent cursor-pointer hover:bg-accent/80">
                        <ArrowRightIcon aria-hidden="true" className="text-accent-foreground"/>
                    </Button>
                </InputGroupAddon>

            </InputGroup>
        </form>
    )
}