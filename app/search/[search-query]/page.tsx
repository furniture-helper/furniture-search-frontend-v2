import {Suspense} from "react";
import type {Metadata} from "next";
import SearchResults from "@/components/elements/SearchResults";
import PrimarySearchBar from "@/components/elements/PrimarySearchBar";
import Spinner from "@/components/ui/spinner";
import {fetchServerSearchResults} from "@/utils/server-search";

export const instant = false

type SearchPageProps = {
    params: Promise<{ 'search-query': string }>
    searchParams: Promise<{ q?: string }>
}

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

async function getSearchQuery({params, searchParams}: SearchPageProps): Promise<string> {
    const {['search-query']: routeQuery} = await params;
    const {q} = await searchParams;
    return q ?? decodeSearchQuery(routeQuery).replaceAll("-", " ");
}

export async function generateMetadata(props: SearchPageProps): Promise<Metadata> {
    const searchQuery = await getSearchQuery(props);
    const title = `Find ${searchQuery} in Sri Lanka`;
    const description = `Compare prices for ${searchQuery} across Sri Lankan retailers.`;

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            type: "website",
        },
    };
}

async function SearchContent({searchQuery}: {searchQuery: string}) {
    const {searchResults, error} = await fetchServerSearchResults(searchQuery);

    return (
        <SearchResults searchResults={searchResults} error={error}/>
    );
}

export default async function Search(props: SearchPageProps) {
    const searchQuery = await getSearchQuery(props);

    return (
        <>
            <div className="p-5 pb-0">
                <PrimarySearchBar searchQuery={searchQuery}/>
            </div>
            <Suspense fallback={<Spinner label="Loading search results" className="min-h-[60vh]"/>}>
                <SearchContent searchQuery={searchQuery}/>
            </Suspense>
        </>
    );
}
