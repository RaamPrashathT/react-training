import { z } from "zod";

export const productSchema = z.object({
    id: z.number(),
    title: z
        .string()
        .min(1, { message: "Title is required" })
        .max(100, { message: "Title must be less than 100 characters" }),
    category: z
        .string()
        .min(1, { message: "Category is required" })
        .max(100, { message: "Category must be less than 100 characters" }),
    description: z
        .string()
        .min(1, { message: "Description is required" })
        .max(1000, {
            message: "Description must be less than 1000 characters",
        }),
    price: z
        .number()
        .min(0, { message: "Price must be greater than or equal to 0" }),
    discountPercentage: z.number().min(0, {
        message: "Discount percentage must be greater than or equal to 0",
    }),
    rating: z
        .number()
        .min(0, { message: "Rating must be greater than or equal to 0" })
        .max(5, { message: "Rating must be less than or equal to 5" }),
    stock: z
        .number()
        .min(0, { message: "Stock must be greater than or equal to 0" }),
    brand: z
        .string()
        .min(1, { message: "Brand is required" })
        .max(100, { message: "Brand must be less than 100 characters" })
        .optional(),
    sku: z.string().optional(),
    thumbnail: z.url(),
});

export const productsResponseSchema = z.object({
    products: z.array(productSchema),
    limit: z
        .number()
        .min(0, { message: "Limit must be greater than or equal to 0" }),
    skip: z
        .number()
        .min(0, { message: "Skip must be greater than or equal to 0" }),
    total: z
        .number()
        .min(0, { message: "Total must be greater than or equal to 0" }),
});

export const createProductInputSchema = z.object({
    title: z
        .string()
        .min(1, "Title is required")
        .max(1000, "Title must be less than 1000 characters"),
    price: z.number().min(1, "Price must be greater than 0"),
    category: z
        .string()
        .min(1, "Category is required")
        .max(10000, "Category must be less than 10000 characters"),
});

export const updateProductInputSchema = productSchema
    .omit({ id: true })
    .partial();

export const deletedProductResponseSchema = productSchema.extend({
    isDeleted: z.boolean(),
    deletedOn: z.iso.datetime(),
});

export type ProductListParams = {
    readonly page: number;
    readonly limit: number;
    readonly search: string;
};

export type Product = z.infer<typeof productSchema>;
export type ProductsResponse = z.infer<typeof productsResponseSchema>;
export type CreateProductInput = z.infer<typeof createProductInputSchema>;
export type UpdateProductInput = z.infer<typeof updateProductInputSchema>;
export type DeletedProductResponse = z.infer<
    typeof deletedProductResponseSchema
>;
