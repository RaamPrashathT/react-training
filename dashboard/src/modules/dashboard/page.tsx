"use client";

import { useUsers } from "@/modules/dashboard/hooks/useUsers";
import { UserGrid } from "@/modules/dashboard/components/UserGrid";

export default function Dashboard() {
    const { data, isLoading, isError, error } = useUsers();

    if (isLoading) {
        return <div>Loading...</div>;
    }
    if (isError) {
        return <div>Error: {error.message}</div>;
    }
    if (!data || data.users.length === 0) {
        return <div>No users found.</div>;
    }

    return (
        <main>
            <h1>Users Dashboard</h1>

            <p>Total users: {data.total}</p>

            <UserGrid users={data.users} />
        </main>
    );
}
