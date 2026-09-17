import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  discoverLists,
  discoverList,
  search,
  mediaItem,
  collectionList,
} from "../api/discover";

function useDiscoverLists() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["discover lists"],
    queryFn: discoverLists,
    staleTime: 1000 * 10,
    retry: (failureCount) => failureCount < 3,
  });

  return { data, isLoading, error };
}

function useDiscoverList(type, listName, enabled = true) {
  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: ["discover-lists", listName, type],
    queryFn: ({ pageParam }) => discoverList(type, listName, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.data.hasMore ? allPages.length + 1 : undefined,
    staleTime: 1000 * 60 * 60 * 60,
    retry: (failureCount, error) => error.status !== 404 && failureCount < 3,
    enabled: enabled,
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

// function useSearch(type, query, page) {
//   const { data, isLoading, error } = useQuery({
//     queryKey: ["search", query, page],
//     queryFn: () => search(type, query, page),
//     enabled: query !== "" && query.length > 3,
//     staleTime: 1000 * 60 * 60 * 60,
//     retry: (failureCount) => failureCount < 3,
//   });

//   return { data, isLoading, error };
// }

function useSearch(type, query) {
  console.log(type, query);
  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    isFetchingNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: ["search", query],
    queryFn: ({ pageParam }) => search(type, query, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasMore ? allPages.length + 1 : undefined,
    staleTime: 1000 * 60 * 60 * 60,
    retry: (failureCount, error) => error.status !== 404 && failureCount < 3,
    enabled: query.length >= 4,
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

function useMediaItem(type, id) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["media-item", type, id],
    queryFn: () => mediaItem(type, id),
    staleTime: 1000 * 60 * 60 * 60,
    retry: (failureCount) => failureCount < 3,
  });

  return { data, isLoading, error };
}

function useCollectionList(id) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["collection", id],
    queryFn: () => collectionList(id),
    staleTime: 1000 * 60 * 60 * 60,
    retry: (failureCount) => failureCount < 3,
  });

  return { data, isLoading, error };
}

export {
  useDiscoverLists,
  useDiscoverList,
  useSearch,
  useMediaItem,
  useCollectionList,
};
