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
  return useInfiniteQuery({
    queryKey: ["user", "list", slug],
    queryFn: ({ pageParam }) => getUserList(slug, pageParam),
    staleTime: 1000 * 60 * 5,
    initialPageParam: "",
    getNextPageParam: (lastPage) =>
      lastPage.data.list.hasMore ? lastPage.data.nextCursor : undefined,
    enabled: slug != null,
    retry: (failureCount, error) => error.status < 500 && failureCount < 3,
  });
}

export { useUserLists, useUserList };
