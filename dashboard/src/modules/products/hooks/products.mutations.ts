import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProduct } from "../services/productsApi";
import {
    CreateProductInput,
    Product,
    ProductListParams,
    ProductsResponse,
} from "../types/products.types";
import { productsKeys } from "./products.keys";

export function useCreateProduct(params: ProductListParams) {
    const queryClient = useQueryClient();
    const queryKey = productsKeys.list(params);
    return useMutation({
        mutationFn: (input: CreateProductInput) => createProduct(input),
        onMutate: async (newProduct: CreateProductInput) => {
            await queryClient.cancelQueries({ queryKey });
            const previousProducts =
                queryClient.getQueryData<ProductsResponse>(queryKey);
            const temporaryProduct: Product = {
                id: -Date.now(),
                title: newProduct.title,
                description: "",
                price: newProduct.price,
                discountPercentage: 0,
                rating: 0,
                stock: 0,
                category: newProduct.category,
                thumbnail: "https://placehold.co/150",
            };

            queryClient.setQueryData<ProductsResponse>(
                queryKey,
                (currentData: ProductsResponse | undefined) => {
                    if (!currentData) {
                        return currentData;
                    }

                    return {
                        ...currentData,
                        products: [temporaryProduct, ...currentData.products],
                        total: currentData.total + 1,
                    };
                },
            );

            return previousProducts;
        },

        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: productsKeys.lists() });
        },

        onError: (error, newProduct, context) => {
            queryClient.setQueryData<ProductsResponse>(queryKey, context as ProductsResponse);
        }
    });
}
