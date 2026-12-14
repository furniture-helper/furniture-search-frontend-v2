import popularSearches from "@/data/popular-searches.json";
import PopularSearchButton from "@/components/elements/PopularSearchButton";
import SubheaderText from "@/components/ui/subheader-text";

export default function PopularSearches() {
    return (
        <section aria-labelledby="popular-searches-heading" className="mx-auto w-full max-w-[720px] px-5 pb-8">
            <SubheaderText id="popular-searches-heading" className="mb-3 text-center">
                Trending Searches
            </SubheaderText>
            <ul className="flex flex-wrap justify-center gap-2">
                {popularSearches.map((searchTerm) => (
                    <li key={searchTerm}>
                        <PopularSearchButton searchTerm={searchTerm}/>
                    </li>
                ))}
            </ul>
        </section>
    );
}
