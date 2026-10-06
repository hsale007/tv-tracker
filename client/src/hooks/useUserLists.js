import { getUserList, getUserLists } from "../api/userLists";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

function useUserLists() {
  const { data, isError, error, isLoading } = useQuery({
    queryKey: ["user", "lists"],
    queryFn: getUserLists,
    staleTime: 1000 * 60 * 5,
    retry: (failureCount, error) => error.status !== 401 && failureCount < 3,
  });

  return { data, isError, error, isLoading };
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
    getNextPageParam: (lastPage, _) =>
      lastPage.data.hasMore ? lastPage.data.nextCursor : undefined,
    retry: (failureCount, error) => error.status !== 401 && failureCount < 3,
  });
  // // // console.log(data);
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
