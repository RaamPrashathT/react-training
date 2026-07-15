import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchMessages } from "../api/messages";

export function useMessages() {
    return useInfiniteQuery({
        queryKey: ["messages"],
        initialPageParam: null,

        queryFn: ({ pageParam }) =>
            fetchMessages({
                before: pageParam,
                limit: 50,
            }),

        getNextPageParam: (lastPage) => {
            if (!lastPage.hasMore) {
                return undefined;
            }

            return lastPage.nextCursor;
        },
    });
}
