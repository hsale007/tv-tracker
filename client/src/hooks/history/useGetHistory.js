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
  return useInfiniteQuery({
    queryKey: ["recently-watched"],
    queryFn: ({ pageParam }) => getRecentlyWatched(pageParam),
    initialPageParam: "",
    getNextPageParam: (lastPage) =>
      lastPage.data.hasMore ? lastPage.data.nextCursor : undefined,
    staleTime: 1000 * 60 * 5,
    enabled: userAuth.data?.data?.user != null,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });
}

function useGetUpNextEpisodes() {
  const userAuth = useUserAuth();
  return useInfiniteQuery({
    queryKey: ["next-up"],
    queryFn: ({ pageParam }) => getUpNextEpisodes(pageParam),
    initialPageParam: "",
    getNextPageParam: (lastPage) =>
      lastPage.data.hasMore ? lastPage.data.nextCursor : undefined,
    staleTime: 1000 * 60 * 5,
    enabled: userAuth.data.data?.user !== null,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });
}

function useGetHistory() {
  const userAuth = useUserAuth();
  return useQuery({
    queryKey: ["history"],
    queryFn: getHistory,
    staleTime: 1000 * 60 * 5,
    enabled: userAuth.data?.data?.user != null,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });
}

// TODO: PROBABLY REDUDANT
function useGetWatchedEpisodes(historyItemId) {
  return useQuery({
    queryKey: ["watched-episodes", historyItemId],
    queryFn: () => getWatchedEpisodes(historyItemId),
    staleTime: 1000 * 60 * 5,
    enabled: historyItemId !== null && historyItemId !== undefined,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });
}

function useGetWatchedEpisodesForSeason(historyItemId, seasonNumber) {
  return useQuery({
    queryKey: ["watched-episodes", seasonNumber],
    queryFn: () => getWatchedEpisodesForSeason(seasonNumber),
    staleTime: 1000 * 60 * 5,
    enabled: historyItemId !== null && historyItemId !== undefined,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });
}

function useGetHistoryItem(historyItemId) {
  return useQuery({
    queryKey: ["history-item", historyItemId],
    queryFn: () => getHistoryItem(historyItemId),
    staleTime: 1000 * 60 * 5,
    enabled: historyItemId != null,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });
}

function useGetEpisodeWatches(episodeId) {
  return useQuery({
    queryKey: ["episode-watches", episodeId],
    queryFn: () => getEpisodeWatches(episodeId),
    staleTime: 1000 * 60 * 5,
    enabled: episodeId !== null && episodeId !== undefined,
    retry: (failureCount, error) => !error.status && failureCount < 3,
  });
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
