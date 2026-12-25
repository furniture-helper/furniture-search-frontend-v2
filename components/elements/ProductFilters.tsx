"use client"

import {useMemo, useState, useSyncExternalStore} from "react";
import {FilterIcon} from "lucide-react";
import {getDomainFromUrl} from "@/utils/url-utils";
import {formatPriceWithCommas} from "@/utils/price-utils";
import {Product} from "@/types/ProductTypes";
import {Button} from "@/components/ui/button";
import {Checkbox} from "@/components/ui/checkbox";
import {Popover, PopoverContent, PopoverTrigger,} from "@/components/ui/popover";
import {RadioGroup, RadioGroupItem} from "@/components/ui/radio-group";
import {Slider} from "@/components/ui/slider";

const FILTER_STORAGE_KEY = "productFilters.preferences.v2";
const PREVIOUS_FILTER_STORAGE_KEY = "productFilters.preferences.v1";
const LEGACY_AVAILABILITY_STORAGE_KEY = "searchResults.inStockOnly";
type PersistedFilters = {
    availability: "all" | "in-stock";
    excludedSites: string[];
    storageError: boolean;
};

const defaultPersistedFilters: PersistedFilters = {
    availability: "all",
    excludedSites: [],
    storageError: false,
};

let persistedFilters: PersistedFilters | null = null;
const filterListeners = new Set<() => void>();

function readPersistedFilters(): PersistedFilters {
    try {
        const storedValue = window.localStorage.getItem(FILTER_STORAGE_KEY);
        if (storedValue !== null) {
            const parsed: unknown = JSON.parse(storedValue);
            if (
                typeof parsed === "object" &&
                parsed !== null &&
                "availability" in parsed &&
                (parsed.availability === "all" || parsed.availability === "in-stock") &&
                "excludedSites" in parsed &&
                Array.isArray(parsed.excludedSites) &&
                parsed.excludedSites.every((site) => typeof site === "string")
            ) {
                return {
                    availability: parsed.availability,
                    excludedSites: parsed.excludedSites,
                    storageError: false,
                };
            }

            return defaultPersistedFilters;
        }

        const previousStoredValue = window.localStorage.getItem(PREVIOUS_FILTER_STORAGE_KEY);
        if (previousStoredValue !== null) {
            const parsed: unknown = JSON.parse(previousStoredValue);
            if (
                typeof parsed === "object" &&
                parsed !== null &&
                "availability" in parsed &&
                (parsed.availability === "all" || parsed.availability === "in-stock")
            ) {
                const migratedFilters: PersistedFilters = {
                    ...defaultPersistedFilters,
                    availability: parsed.availability,
                };
                window.localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify({
                    availability: migratedFilters.availability,
                    excludedSites: migratedFilters.excludedSites,
                }));
                return migratedFilters;
            }
        } else {
            const legacyAvailability = window.localStorage.getItem(LEGACY_AVAILABILITY_STORAGE_KEY);
            if (legacyAvailability === "true") {
                const migratedFilters = {...defaultPersistedFilters, availability: "in-stock" as const};
                window.localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(migratedFilters));
                return migratedFilters;
            }
        }

        return defaultPersistedFilters;
    } catch {
        return {...defaultPersistedFilters, storageError: true};
    }
}

function getPersistedFiltersSnapshot() {
    if (persistedFilters === null) {
        persistedFilters = readPersistedFilters();
    }

    return JSON.stringify(persistedFilters);
}

function getServerFiltersSnapshot() {
    return JSON.stringify(defaultPersistedFilters);
}

function subscribeToFilters(listener: () => void) {
    filterListeners.add(listener);

    const handleStorage = (event: StorageEvent) => {
        if (event.key !== FILTER_STORAGE_KEY && event.key !== null) {
            return;
        }

        persistedFilters = readPersistedFilters();
        listener();
    };

    window.addEventListener("storage", handleStorage);
    return () => {
        filterListeners.delete(listener);
        window.removeEventListener("storage", handleStorage);
    };
}

function updatePersistedFilters(
    updates: Partial<Pick<PersistedFilters, "availability" | "excludedSites">>
) {
    const currentFilters = persistedFilters ?? readPersistedFilters();
    const nextFilters = {...currentFilters, ...updates, storageError: false};

    try {
        window.localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify({
            availability: nextFilters.availability,
            excludedSites: nextFilters.excludedSites,
        }));
    } catch {
        nextFilters.storageError = true;
    }

    persistedFilters = nextFilters;
    filterListeners.forEach((listener) => listener());
}

function getFilterSummary(
    availability: PersistedFilters["availability"],
    excludedSites: string[],
    priceRange: [number, number] | null
) {
    const summary: string[] = [];
    if (availability === "in-stock") {
        summary.push("In stock only");
    }
    if (excludedSites.length > 0) {
        summary.push(`${excludedSites.length} site${excludedSites.length === 1 ? "" : "s"} excluded`);
    }

    if (priceRange) {
        summary.push(`LKR ${formatPriceWithCommas(priceRange[0])}–${formatPriceWithCommas(priceRange[1])}`);
    }

    return summary;
}

export type ProductFiltersState = {
    availability: PersistedFilters["availability"];
    excludedSites: string[];
    availableSites: string[];
    priceBounds: [number, number];
    priceRange: [number, number];
    priceRangeDisabled: boolean;
    storageError: boolean;
    hasActiveFilters: boolean;
    filterSummary: string[];
    matchesProduct: (product: Product) => boolean;
    setAvailability: (availability: PersistedFilters["availability"]) => void;
    toggleSite: (site: string) => void;
    setPriceRange: (value: [number, number]) => void;
    clearFilters: () => void;
};

export function useProductFilters(products: Product[]): ProductFiltersState {
    const preferenceSnapshot = useSyncExternalStore(
        subscribeToFilters,
        getPersistedFiltersSnapshot,
        getServerFiltersSnapshot
    );
    const preferences = JSON.parse(preferenceSnapshot) as PersistedFilters;
    const [selectedPriceRange, setSelectedPriceRange] = useState<[number, number] | null>(null);

    const availableSites = useMemo(
        () => Array.from(new Set(products.map((product) => getDomainFromUrl(product.url)).filter(Boolean))).sort(),
        [products]
    );
    const prices = products.map((product) => product.price).filter(Number.isFinite);
    const {min: dataMinPrice, max: dataMaxPrice} = prices.reduce(
        (bounds, price) => ({
            min: Math.min(bounds.min, price),
            max: Math.max(bounds.max, price),
        }),
        {min: Number.POSITIVE_INFINITY, max: Number.NEGATIVE_INFINITY}
    );
    const hasPrices = prices.length > 0;
    const minPriceBound = hasPrices ? dataMinPrice : 0;
    const maxPriceBound = hasPrices ? dataMaxPrice : 1;
    const priceBounds: [number, number] = [
        minPriceBound,
        maxPriceBound > minPriceBound ? maxPriceBound : minPriceBound + 1,
    ];
    const priceRangeDisabled = !hasPrices || dataMaxPrice === dataMinPrice;
    const priceRange: [number, number] = selectedPriceRange
        ? [
            Math.max(priceBounds[0], Math.min(selectedPriceRange[0], priceBounds[1])),
            Math.min(priceBounds[1], Math.max(selectedPriceRange[1], priceBounds[0])),
        ]
        : priceBounds;
    const hasPriceFilter = !priceRangeDisabled &&
        (priceRange[0] > priceBounds[0] || priceRange[1] < priceBounds[1]);
    const activePriceRange = hasPriceFilter ? priceRange : null;
    const filterSummary = getFilterSummary(preferences.availability, preferences.excludedSites, activePriceRange);

    const matchesProduct = (product: Product) => {
        if (preferences.availability === "in-stock" && !product.availability) {
            return false;
        }

        const site = getDomainFromUrl(product.url);
        if (preferences.excludedSites.includes(site)) {
            return false;
        }

        if (hasPriceFilter && product.price < priceRange[0]) {
            return false;
        }
        if (hasPriceFilter && product.price > priceRange[1]) {
            return false;
        }

        return true;
    };

    return {
        availability: preferences.availability,
        excludedSites: preferences.excludedSites,
        availableSites,
        priceBounds,
        priceRange,
        priceRangeDisabled,
        storageError: preferences.storageError,
        hasActiveFilters: filterSummary.length > 0,
        filterSummary,
        matchesProduct,
        setAvailability: (availability) => updatePersistedFilters({availability}),
        toggleSite: (site) => {
            const excludedSites = preferences.excludedSites.includes(site)
                ? preferences.excludedSites.filter((excludedSite) => excludedSite !== site)
                : [...preferences.excludedSites, site].sort();
            updatePersistedFilters({excludedSites});
        },
        setPriceRange: setSelectedPriceRange,
        clearFilters: () => {
            updatePersistedFilters({availability: "all", excludedSites: []});
            setSelectedPriceRange(null);
        },
    };
}

type Props = {
    filters: ProductFiltersState;
};

export default function ProductFilters({filters}: Props) {
    const siteOptions = Array.from(new Set([...filters.availableSites, ...filters.excludedSites])).sort();
    const includedSites = filters.availableSites.filter((site) => !filters.excludedSites.includes(site));
    const excludedSites = siteOptions.filter((site) => filters.excludedSites.includes(site));

    return (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Popover>
                <PopoverTrigger
                    className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 border border-foreground/30 bg-white px-4 text-sm font-medium text-foreground transition-colors hover:bg-foreground-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                    <FilterIcon className="size-4"/>
                    <span>Filter</span>
                </PopoverTrigger>
                <PopoverContent
                    align="start"
                    className="w-96 max-w-[calc(100vw-2rem)] gap-4 rounded-none border border-foreground/15 bg-white p-4 text-foreground/70"
                >
                    <fieldset className="flex flex-col gap-2">
                        <legend className="mb-1 text-sm font-semibold text-foreground/70">Site</legend>
                        <div className="grid grid-cols-2 gap-3">
                            <fieldset className="flex min-w-0 flex-col gap-2">
                                <legend className="mb-1 text-xs font-medium text-foreground/60">Included</legend>
                                <div className="flex max-h-40 flex-col gap-2 overflow-y-auto">
                                    {includedSites.length > 0 ? includedSites.map((site) => (
                                        <label key={site} className="flex cursor-pointer items-center gap-2 text-sm">
                                            <Checkbox
                                                checked
                                                onCheckedChange={() => filters.toggleSite(site)}
                                                className="data-checked:border-accent data-checked:bg-accent"
                                            />
                                            <span className="break-all text-foreground/70">{site}</span>
                                        </label>
                                    )) : (
                                        <span className="text-xs text-foreground/50">No sites</span>
                                    )}
                                </div>
                            </fieldset>
                            <fieldset className="flex min-w-0 flex-col gap-2">
                                <legend className="mb-1 text-xs font-medium text-foreground/60">Excluded</legend>
                                <div className="flex max-h-40 flex-col gap-2 overflow-y-auto">
                                    {excludedSites.length > 0 ? excludedSites.map((site) => (
                                        <label key={site} className="flex cursor-pointer items-center gap-2 text-sm">
                                            <Checkbox
                                                checked={false}
                                                onCheckedChange={() => filters.toggleSite(site)}
                                                className="data-checked:border-accent data-checked:bg-accent"
                                            />
                                            <span className="break-all text-foreground/70">{site}</span>
                                        </label>
                                    )) : (
                                        <span className="text-xs text-foreground/50">None</span>
                                    )}
                                </div>
                            </fieldset>
                        </div>
                    </fieldset>

                    <fieldset className="flex flex-col gap-2">
                        <legend className="mb-1 text-sm font-semibold text-foreground/70">Price range (LKR)</legend>
                        <div className="flex items-center justify-between text-xs text-foreground/55">
                            <span>{formatPriceWithCommas(filters.priceRange[0])}</span>
                            <span>
                                {formatPriceWithCommas(
                                    filters.priceRangeDisabled ? filters.priceRange[0] : filters.priceRange[1]
                                )}
                            </span>
                        </div>
                        <Slider
                            min={filters.priceBounds[0]}
                            max={filters.priceBounds[1]}
                            step={1}
                            value={filters.priceRange}
                            onValueChange={(value) => {
                                if (Array.isArray(value) && value.length === 2) {
                                    filters.setPriceRange([value[0], value[1]]);
                                }
                            }}
                            disabled={filters.priceRangeDisabled}
                            aria-label="Price range"
                            className="[&_[data-slot=slider-range]]:bg-accent [&_[data-slot=slider-track]]:bg-foreground/15 [&_[data-slot=slider-thumb]]:border-accent"
                        />
                    </fieldset>

                    <fieldset className="flex flex-col gap-2">
                        <legend className="mb-1 text-sm font-semibold text-foreground/70">Availability</legend>
                        <RadioGroup
                            value={filters.availability}
                            onValueChange={(value) => {
                                if (value === "all" || value === "in-stock") {
                                    filters.setAvailability(value);
                                }
                            }}
                            className="gap-2"
                        >
                            <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground/70">
                                <RadioGroupItem
                                    value="all"
                                    className="data-checked:border-accent data-checked:bg-accent"
                                />
                                <span>All</span>
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground/70">
                                <RadioGroupItem
                                    value="in-stock"
                                    className="data-checked:border-accent data-checked:bg-accent"
                                />
                                <span>In stock only</span>
                            </label>
                        </RadioGroup>
                    </fieldset>
                </PopoverContent>
            </Popover>

            <span aria-live="polite" className="text-xs text-foreground/50">
                {filters.hasActiveFilters
                    ? `Filters applied: ${filters.filterSummary.join(" · ")}`
                    : "No filters applied"}
            </span>
            {filters.hasActiveFilters && (
                <Button
                    type="button"
                    variant="ghost"
                    onClick={filters.clearFilters}
                    className="h-auto cursor-pointer rounded-none px-1 py-1 text-xs text-foreground/60 underline underline-offset-2"
                >
                    Clear filters
                </Button>
            )}

            {filters.storageError && (
                <span role="status" className="w-full text-sm text-red-500">
                    Filter preferences could not be saved in this browser.
                </span>
            )}
        </div>
    );
}
