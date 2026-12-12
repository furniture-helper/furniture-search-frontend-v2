import PrimarySearchBar from "@/components/elements/PrimarySearchBar";

export default function ProductNotFound() {
    return (
        <section className="flex flex-1 items-center justify-center px-5 py-20">
            <div className="flex w-full max-w-lg flex-col items-start gap-4 text-left">
                <h1 className="whitespace-nowrap font-serif text-3xl font-semibold text-foreground">
                    <span className="text-accent">404</span>{" "}
                    <span>not found</span>
                </h1>
                <p className="text-sm font-light text-muted-foreground">
                    We couldn&apos;t find a product at that URL. Check the address and try again.
                </p>
                <PrimarySearchBar/>
            </div>
        </section>
    );
}
