import { getUserList, getUserLists } from "../../api/userLists";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import useUserAuth from "../useUserAuth";

function useUserLists() {
  const userAuth = useUserAuth();
  return useQuery({
    queryKey: ["user", "lists"],
    queryFn: getUserLists,
    enabled: !!userAuth?.data?.data?.user,
    staleTime: 1000 * 60 * 5,
    retry: (failureCount, error) => error.status !== 401 && failureCount < 3,
    meta: {
      errorMessage:
        "Unable to load your lists. Some features may be unavailable.",
    },
  });
}

function useUserList(slug) {
  const {
    data,
    isError,
    isLoading,
    error,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: ["user", "list", slug],
    queryFn: ({ pageParam }) => getUserList(slug, pageParam),
    staleTime: 1000 * 60 * 5,
    initialPageParam: "",
    getNextPageParam: (lastPage) =>
      lastPage.data.hasMore ? lastPage.data.nextCursor : undefined,
    retry: (failureCount, error) => error.status !== 401 && failureCount < 3,
  });
  return {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
  };
}

export { useUserLists, useUserList };
