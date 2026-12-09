import type {Metadata} from "next";
import SearchResults from "@/components/elements/SearchResults";

export const instant = false

function decodeSearchQuery(searchQuery: string): string {
    try {
        return decodeURIComponent(searchQuery);
    } catch (error) {
        if (error instanceof URIError) {
            return searchQuery;
        }
        throw error;
    }
}

export async function generateMetadata({params, searchParams}: {
    params: Promise<{ 'search-query': string }>
    searchParams: Promise<{ q?: string }>
}): Promise<Metadata> {
    const {['search-query']: routeQuery} = await params;
    const {q} = await searchParams;
    const searchQuery = q ?? decodeSearchQuery(routeQuery).replaceAll("-", " ");
    return {title: `Find ${searchQuery} in Sri Lanka`};
}

export default async function Search({params, searchParams}: {
    params: Promise<{ 'search-query': string }>
    searchParams: Promise<{ q?: string }>
}) {
    const {['search-query']: routeQuery} = await params
    const {q} = await searchParams
    const searchQuery = q ?? decodeSearchQuery(routeQuery).replaceAll("-", " ");

    return (
        <SearchResults searchQuery={searchQuery}/>
    );
}
