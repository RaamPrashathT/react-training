import { api } from "@/lib/axios";
import {
    type CreateProductInput,
    type ProductListParams,
    type UpdateProductInput,
    deletedProductResponseSchema,
    productSchema,
    productsResponseSchema,
} from "../types/products.types";

export async function getProducts({ page, limit, search }: ProductListParams) {
    const skip = (page - 1) * limit;
    const hasSearch = search.trim().length > 0;
    const endpoint = hasSearch ? "/products/search" : "/products";

    const response = await api.get(endpoint, {
        params: hasSearch ? { q: search, skip, limit } : { skip, limit },
    });

    return productsResponseSchema.parse(response.data);
}

export async function getProductById(id: number) {
    const response = await api.get(`/products/${id}`);

    return productSchema.parse(response.data);
}

export async function createProduct(input: CreateProductInput) {
    const response = await api.post("/products/add", input);

    return productSchema.parse(response.data);
}

export async function updateProduct(id: number, input: UpdateProductInput) {
    const response = await api.put(`/products/${id}`, input);

    return productSchema.parse(response.data);
}

export async function deleteProduct(id: number) {
    const response = await api.delete(`/products/${id}`);

    return deletedProductResponseSchema.parse(response.data);
}
