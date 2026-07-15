import { api } from "@/lib/axios";
import {
    usersResponseSchema,
    type UsersResponse,
} from "@/modules/dashboard/types/user.types";

export async function getUsers(): Promise<UsersResponse> {
    const response = await api.get("/users", {
        params: {
            limit: 30,
        },
    });
    return usersResponseSchema.parse(response.data);
}
