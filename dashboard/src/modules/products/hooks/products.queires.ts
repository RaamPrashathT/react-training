import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { productsKeys } from "./products.keys";
import { getProductById, getProducts } from "../services/productsApi";
import { type ProductListParams } from "../types/products.types";

export function useProduct(productId: number | null) {
    return useQuery({
        queryKey: productId
            ? productsKeys.detail(productId)
            : productsKeys.details(),
        queryFn: () => getProductById(productId as number),
        enabled: productId !== null,
        staleTime: 1000 * 60 * 5,
    });
}

export function useProducts(params: ProductListParams) {
    return useQuery({
        queryKey: productsKeys.list(params),
        queryFn: () => getProducts(params),
        placeholderData: keepPreviousData,
        staleTime: 1000 * 60 * 5,
    });
}
