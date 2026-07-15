import { type ProductListParams } from "../types/products.types";

export const productsKeys = {
    all: ["products"] as const,

    lists: () => [...productsKeys.all, "list"] as const,

    list: (params: ProductListParams) =>
        [...productsKeys.lists(), params] as const,

    details: () => [...productsKeys.all, "detail"] as const,

    detail: (id: number) => [...productsKeys.details(), id] as const,
};
