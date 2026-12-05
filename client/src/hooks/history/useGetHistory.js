import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import useUserAuth from "../useUserAuth";
import {
  getHistory,
  getRecentlyWatched,
  getUpNextEpisodes,
  getWatchedEpisodes,
  getHistoryItem,
  getEpisodeWatches,
  getWatchedEpisodesForSeason,
} from "../../api/userHistory";

function useGetRecentlyWatched() {
  const userAuth = useUserAuth();
  const { data, isError, error, isLoading } = useInfiniteQuery({
    queryKey: ["recently-watched"],
    queryFn: ({ pageParam }) => getRecentlyWatched(pageParam),
    initialPageParam: "",
    getNextPageParam: (lastPage) =>
      lastPage.data.hasMore ? lastPage.data.nextCursor : undefined,
    staleTime: 1000 * 60 * 5,
    enabled: userAuth.data?.data?.user !== null,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });

  return { data, isError, error, isLoading };
}

function useGetUpNextEpisodes() {
  const userAuth = useUserAuth();
  const { data, isError, error, isLoading } = useInfiniteQuery({
    queryKey: ["next-up"],
    queryFn: ({ pageParam }) => getUpNextEpisodes(pageParam),
    initialPageParam: "",
    getNextPageParam: (lastPage) =>
      lastPage.data.hasMore ? lastPage.data.nextCursor : undefined,
    staleTime: 1000 * 60 * 5,
    enabled: userAuth.data.data?.user !== null,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });
  return { data, isError, error, isLoading };
}

function useGetHistory() {
  const userAuth = useUserAuth();
  const { data, isError, error, isLoading } = useQuery({
    queryKey: ["history"],
    queryFn: getHistory,
    staleTime: 1000 * 60 * 5,
    enabled: userAuth.data?.data?.user !== null,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });
  return { data, isError, error, isLoading };
}

// TODO: PROBABLY REDUDANT
function useGetWatchedEpisodes(historyItemId) {
  const { data, isError, error, isLoading } = useQuery({
    queryKey: ["watched-episodes", historyItemId],
    queryFn: () => getWatchedEpisodes(historyItemId),
    staleTime: 1000 * 60 * 5,
    enabled: historyItemId !== null && historyItemId !== undefined,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });
  return { data, isError, error, isLoading };
}

function useGetWatchedEpisodesForSeason(historyItemId, seasonNumber) {
  const { data, isError, error, isLoading } = useQuery({
    queryKey: ["watched-episodes", seasonNumber],
    queryFn: () => getWatchedEpisodesForSeason(seasonNumber),
    staleTime: 1000 * 60 * 5,
    enabled: historyItemId !== null && historyItemId !== undefined,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });
  return { data, isError, error, isLoading };
}

function useGetHistoryItem(historyItemId) {
  const { data, isLoading, error, isError } = useQuery({
    queryKey: ["history-item", historyItemId],
    queryFn: () => getHistoryItem(historyItemId),
    staleTime: 1000 * 60 * 5,
    enabled: historyItemId !== null && historyItemId !== undefined,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });
  return { data, isLoading, error, isError };
}

function useGetEpisodeWatches(episodeId) {
  const { data, isLoading, error, isError } = useQuery({
    queryKey: ["episode-watches", episodeId],
    queryFn: () => getEpisodeWatches(episodeId),
    staleTime: 1000 * 60 * 5,
    enabled: episodeId !== null && episodeId !== undefined,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });
  return { data, isLoading, error, isError };
}

export {
  useGetRecentlyWatched,
  useGetHistory,
  useGetWatchedEpisodes,
  useGetHistoryItem,
  useGetWatchedEpisodesForSeason,
  useGetEpisodeWatches,
  useGetUpNextEpisodes,
};
