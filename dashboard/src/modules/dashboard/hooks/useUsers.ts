"use client";

import { useQuery } from "@tanstack/react-query";
import { getUsers } from "@/modules/dashboard/services/usersApi";

export function useUsers() {
    return useQuery({
        queryKey: ["users"],
        queryFn: getUsers,
    });
}   