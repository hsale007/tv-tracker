import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  removeEpisodeFromHistory,
  removeEpisodeWatchEvent,
  removeMediaFromHistory,
  removeMovieWatchEvent,
  removeSeasonFromHistory,
} from "../../api/userHistory";
import { errorToast, successToast } from "../../helpers/toast";

const removeHistoryItemFromCache = ({ queryClient, historyItemId }) => {
  console.log(historyItemId);
  queryClient.removeQueries({
    queryKey: ["history-item", historyItemId],
    exact: true,
  });
  queryClient.setQueryData(["history"], (oldData) => {
    if (!oldData) return oldData;
    return {
      ...oldData,
      data: {
        historyItems: oldData.data?.historyItems.filter(
          (item) => item.id !== historyItemId,
        ),
      },
    };
  });
};

// removes full watches (not plays)
const removeWatchedEpisodesFromHistory = ({
  queryClient,
  historyItemId,
  showProgress,
  seasonNumber,
  episodeNumber,
}) => {
  const isSeason = seasonNumber != null && episodeNumber == null;
  const isEpisode = seasonNumber != null && episodeNumber != null;
  if (!isSeason && !isEpisode) return;

  queryClient.setQueryData(["history-item", historyItemId], (prevResponse) => {
    if (!prevResponse?.data) {
      queryClient.invalidateQueries({
        queryKey: ["history-item", historyItemId],
        exact: true,
      });
      return;
    }
    const historyItem = prevResponse.data.historyItem;
    const oldWatchItems = historyItem?.watchItems;

    return {
      ...prevResponse,
      data: {
        historyItem: {
          ...historyItem,
          ...(showProgress && { showProgress }),
          watchItems: isSeason
            ? oldWatchItems.filter(
                (watchItem) => watchItem.seasonNumber !== seasonNumber,
              )
            : oldWatchItems.filter(
                (watchItem) =>
                  !(
                    watchItem.seasonNumber === seasonNumber &&
                    watchItem.episodeNumber === episodeNumber
                  ),
              ),
        },
      },
    };
  });
};

function useRemoveMediaFromHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: removeMediaFromHistory,
    onSuccess: (response, variables) => {
      const { historyItemId } = response?.data;
      console.log(variables);
      if (!historyItemId) return;
      if (variables.type === "show")
        successToast(
          `Removed all episodes of "${variables.title}" from history`,
        );
      else if (variables.type === "movie")
        successToast(`Removed "${variables.title}" from history`);

      removeHistoryItemFromCache({ queryClient, historyItemId });

      const queries = queryClient.getQueryCache().getAll();
      queries.forEach((query) => {
        console.log("Key:", query.queryKey, "State:", query.state);
      });
    },
    onError: (error) => console.error(error),
  });
  return { mutate, isPending, error, isError };
}

function useRemoveSeasonFromHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: removeSeasonFromHistory,
    onSuccess: (response, variables) => {
      const {
        historyItemId,
        historyItemDeleted,
        showProgress,
        deletedEpisodesCount,
      } = response?.data;
      if (!historyItemId) return;

      successToast(
        `Removed all watched episodes from Season ${variables.seasonNumber}`,
      );

      if (historyItemDeleted) {
        removeHistoryItemFromCache({ queryClient, historyItemId });
        return;
      }
      removeWatchedEpisodesFromHistory({
        queryClient,
        historyItemId,
        showProgress,
        seasonNumber: variables.seasonNumber,
      });
    },
    onError: (error) => {
      if (error.code && error.message) {
        errorToast(error.message);
        return;
      }
      errorToast("Could not add to history");
    },
  });
  return { mutate, isPending, isError, error };
}

function useRemoveEpisodeFromHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: removeEpisodeFromHistory,
    onSuccess: (response, variables) => {
      const {
        historyItemId,
        historyItemDeleted,
        showProgress,
        deletedEpisodesCount,
      } = response?.data;

      if (!historyItemId) return;

      if (historyItemDeleted) {
        removeHistoryItemFromCache({
          queryClient,
          historyItemId,
        });
        return;
      }
      removeWatchedEpisodesFromHistory({
        queryClient,
        historyItemId,
        showProgress,
        seasonNumber: variables.seasonNumber,
        episodeNumber: variables.episodeNumber,
      });
    },
    onError: (error) => console.error(error),
  });
  return { mutate, isPending, isError, error };
}

function useRemoveEpisodeWatchEvent() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: removeEpisodeWatchEvent,
    onSuccess: (data) => {
      if (!data) return;
      const {
        episodeWatch: deletedItem,
        historyItemDeleted,
        episodeBecameUnwatched,
        updatedShowProgress,
      } = data.data;
      if (!deletedItem) return;
      if (historyItemDeleted) {
        removeHistoryItemFromCache(deletedItem.historyItemId);
        return;
      }

      queryClient.setQueryData(
        ["history-item", deletedItem.historyItemId],
        (prevData) => {
          if (!prevData) return prevData;
          const historyItem = prevData.data.historyItem;
          return {
            ...prevData,
            data: {
              historyItem: {
                ...historyItem,
                ...(updatedShowProgress && {
                  showProgress: updatedShowProgress,
                }),
                ...(historyItem.watchItems && {
                  watchItems: historyItem.watchItems.filter(
                    (item) => item.id !== deletedItem.id,
                  ),
                }),
              },
            },
          };
        },
      );

      if (episodeBecameUnwatched) {
        queryClient.setQueryData(
          ["watched-episodes", deletedItem.historyItemId],
          (prevData) => {
            if (!prevData) return;
            const prevWatchedEpisodes = prevData.data?.watchedEpisodes;
            if (!prevWatchedEpisodes) return;
            return {
              ...prevData,
              data: {
                watchedEpisodes: prevWatchedEpisodes.filter(
                  (watchEpisodeId) => watchEpisodeId !== deletedItem.episodeId,
                ),
              },
            };
          },
        );
      }

      queryClient.setQueryData(
        ["episode-watches", deletedItem.episodeId],
        (prevEpisodeWatches) => {
          if (!prevEpisodeWatches) return prevEpisodeWatches;
          const watchEvents = prevEpisodeWatches?.data?.watchItems;
          if (!watchEvents) return prevEpisodeWatches;
          return {
            ...prevEpisodeWatches,
            data: {
              watchItems: watchEvents.filter(
                (watch) => watch.id !== deletedItem.id,
              ),
            },
          };
        },
      );
    },
    onError: (error) => console.error(error),
  });
  return { mutate, isPending, error, isError };
}

function useRemoveMovieWatchEvent() {
  const queryClient = useQueryClient();
  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: removeMovieWatchEvent,
    onSuccess: (data) => {
      const deletedWatchItem = data?.data?.watchItem;
      if (!deletedWatchItem) return;
      if (data?.data?.historyItemDeleted) {
        removeHistoryItemFromCache(queryClient, deletedWatchItem.historyItemId);
        return;
      }
      queryClient.setQueryData(
        ["history-item", deletedWatchItem.historyItemId],
        (oldData) => {
          const historyItem = oldData?.data?.historyItem;
          if (!historyItem) return oldData;
          return {
            ...oldData,
            data: {
              historyItem: {
                ...historyItem,
                watchItems: historyItem?.watchItems.filter(
                  (watch) => watch.id !== deletedWatchItem.id,
                ),
              },
            },
          };
        },
      );
    },
    onError: (error) => console.error(error),
  });
  return { mutate, isPending, isError, error };
}

export {
  useRemoveMediaFromHistory,
  useRemoveSeasonFromHistory,
  useRemoveEpisodeFromHistory,
  useRemoveEpisodeWatchEvent,
  useRemoveMovieWatchEvent,
};
