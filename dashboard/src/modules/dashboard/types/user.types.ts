import { z } from "zod";

export const userSchema = z.object({
    id: z.number(),
    firstName: z
        .string()
        .min(1, { message: "First name is required" })
        .max(100, { message: "First name must be less than 100 characters" }),
    lastName: z
        .string()
        .min(1, { message: "Last name is required" })
        .max(100, { message: "Last name must be less than 100 characters" }),
    age: z
        .number()
        .min(1, { message: "Age must be greater than 0" })
        .max(120, { message: "Age must be less than 120" }),
    gender: z.enum(["male", "female"], {
        message: "Gender must be either male or female",
    }),
    email: z.email({ message: "Invalid email address" }),
    image: z.url({ message: "Invalid image URL" }),
});

export const usersResponseSchema = z.object({
    users: z.array(userSchema),
    total: z
        .number()
        .min(0, { message: "Total must be greater than or equal to 0" }),
    skip: z
        .number()
        .min(0, { message: "Skip must be greater than or equal to 0" }),
    limit: z
        .number()
        .min(0, { message: "Limit must be greater than or equal to 0" }),
});

export type User = z.infer<typeof userSchema>;
export type UsersResponse = z.infer<typeof usersResponseSchema>;