import { useQuery } from "@tanstack/react-query";
import { discoverLists, discoverList, search } from "../api/discover";

function useDiscoverLists() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["discover lists"],
    queryFn: discoverLists,
    staleTime: 1000 * 60 * 60 * 60,
    retry: (failureCount, error) => error?.status >= 500 && failureCount < 3,
  });
  let map;
  if (!isLoading && data) {
    map = new Map(data.data?.map((list) => [list.slug, list]));
  }
  return { data, isLoading, error, map };
}

function useDiscoverList(type, listName, page = 1, enabled = true) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["discover", type, listName, page],
    queryFn: () => discoverList(type, listName, page),
    // TODO UNCOMMENT STALE TIME
    // staleTime: 1000 * 60 * 60 * 60,
    retry: (failureCount, error) => error?.status >= 500 && failureCount < 3,
    enabled: enabled,
  });

  return { data, isLoading, error };
}

function useSearch(type, query, page) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["search", query, page],
    queryFn: () => search(type, query, page),
    enabled: query !== "" && query.length > 3,
    // TODO UNCOMMENT STALE TIME
    // staleTime: 1000 * 60 * 60 * 60,
    retry: (failureCount, error) => error?.status >= 500 && failureCount < 3,
  });

  return { data, isLoading, error };
}

export { useDiscoverLists, useDiscoverList, useSearch };
