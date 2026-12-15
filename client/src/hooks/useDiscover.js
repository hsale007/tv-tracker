import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import {
  discoverLists,
  discoverList,
  search,
  mediaItem,
  collectionList,
} from "../api/discover";

function useDiscoverLists() {
  return useQuery({
    queryKey: ["discover-lists"],
    queryFn: discoverLists,
    staleTime: 0,
  });
}

function useDiscoverList(type, listName, time = "", enabled = true) {
  return useInfiniteQuery({
    queryKey: ["discover-lists", listName, type, time],
    queryFn: ({ pageParam }) => discoverList(type, listName, time, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.data.list.hasMore ? allPages.length + 1 : undefined,
    staleTime: 1000 * 60 * 60 * 60,
    retry: (failureCount, error) => error.status < 500 && failureCount < 3,
    enabled: enabled,
  });
}

function useSearch(type, query, isEnabled = true) {
  return useInfiniteQuery({
    queryKey: ["search", type, query],
    queryFn: ({ pageParam }) => search(type, query, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.data.results.hasMore ? allPages.length + 1 : undefined,
    staleTime: 1000 * 60 * 60 * 60,
    retry: (failureCount, error) => error.status !== 404 && failureCount < 3,
    enabled: isEnabled,
  });
}

function useMediaItem(type, id) {
  return useQuery({
    queryKey: ["media-item", type, id],
    queryFn: () => mediaItem(type, id),
    staleTime: 1000 * 60 * 60 * 60 * 24,
    enabled: type != null && id != null,
    retry: (failureCount) => failureCount < 3,
  });
}

function useCollectionList(id) {
  return useQuery({
    queryKey: ["collection", id],
    queryFn: () => collectionList(id),
    staleTime: 1000 * 60 * 60 * 60 * 24,
    retry: (failureCount) => failureCount < 3,
  });
}

export {
  useDiscoverLists,
  useDiscoverList,
  useSearch,
  useMediaItem,
  useCollectionList,
};
