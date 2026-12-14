export type ProductCorrectionType = "product" | "not_product";

export type ProductCorrectionFields = {
    type: ProductCorrectionType;
    product_title: string | null;
    product_image: string | null;
    product_price: number | null;
    in_stock: boolean | null;
};

export type PageLabelCorrection = ProductCorrectionFields & {
    url: string;
};
