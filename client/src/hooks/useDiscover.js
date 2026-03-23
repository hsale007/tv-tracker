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

function useDiscoverList(type, listName, page, enabled = true) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["discover", `${type}`, `${listName}, ${page}`],
    queryFn: () => discoverList(type, listName, page),
    staleTime: 0,
    retry: (failureCount, error) => error?.status >= 500 && failureCount < 3,
    enabled: enabled,
  });

  return { data, isLoading, error };
}

function useSearch(type, query) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["search", query],
    queryFn: () => search(type, query),
    enabled: query !== "" && query.length > 3,
    staleTime: 1000 * 60 * 60 * 60,
  });

  return { data, isLoading, error };
}

export { useDiscoverLists, useDiscoverList, useSearch };
