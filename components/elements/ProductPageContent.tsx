import ProductView from "@/components/elements/ProductView";
import PrimarySearchBar from "@/components/elements/PrimarySearchBar";
import PriceHistoryView from "@/components/elements/PriceHistoryView";
import SimilarProducts from "@/components/elements/SimilarProducts";
import {UseProductDataResult} from "@/hooks/useProductData";
import Spinner from "@/components/ui/spinner";

export default function ProductPageContent({product, isLoading, error}: UseProductDataResult) {
    return (
        <div className="flex flex-col p-5">
            <PrimarySearchBar searchQuery={product?.title || ""}/>

            <div className="flex flex-col">
                {error ? (
                    <span className="text-red-500">{error}</span>
                ) : isLoading ? (
                    <Spinner label="Loading product" className="min-h-[60vh]"/>
                ) : product ? (
                    <div className="flex flex-col gap-5">
                        <ProductView product={product}>
                            <PriceHistoryView product={product}/>
                            <SimilarProducts product={product}/>
                        </ProductView>
                    </div>
                ) : (
                    <span>Product not found</span>
                )}
            </div>
        </div>
    );
}
