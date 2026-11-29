import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  removeEpisodeFromHistory,
  removeEpisodeWatchEvent,
  removeMediaFromHistory,
  removeMovieWatchEvent,
  removeSeasonFromHistory,
} from "../../api/userHistory";
import { errorToast, successToast } from "../../helpers/toast";

const removeHistoryItemFromCache = (queryClient, historyItemId) => {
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

function useRemoveMediaFromHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: removeMediaFromHistory,
    onSuccess: (data) => {
      const deletedItem = data?.data?.item;
      if (!deletedItem) return;
      const mediaItem = deletedItem.media;
      if (mediaItem.type === "show")
        queryClient.removeQueries({
          queryKey: ["watched-episodes", deletedItem.historyItemId],
        });
      queryClient.setQueryData(["history"], (prevHistoryItems) => {
        const historyItems = prevHistoryItems?.data?.historyItems;
        if (!deletedItem || !historyItems) return prevHistoryItems;

        return {
          ...prevHistoryItems,
          data: {
            historyItems: historyItems.filter(
              (item) => item.id !== deletedItem.id,
            ),
          },
        };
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
      console.log(response, variables);
      const {
        historyItemId,
        historyItemDeleted,
        showProgress,
        deletedEpisodesCount,
      } = response?.data;

      successToast(
        `Removed all watched episodes from Season ${variables.seasonNumber}`,
      );

      if (historyItemDeleted) {
        removeHistoryItemFromCache({ queryClient, historyItemId });
        return;
      }

      queryClient.setQueryData(
        ["history-item", historyItemId],
        (prevResponse) => {
          console.log("in here");
          console.log({ prevResponse });
          const oldHistoryItem = prevResponse?.data?.historyItem;

          if (!oldHistoryItem || !showProgress) {
            queryClient.invalidateQueries({
              queryKey: ["history-item", historyItemId],
              exact: true,
            });
            return;
          }

          const oldWatchItems = oldHistoryItem.watchItems || [];
          const newWatchItems = oldWatchItems.filter(
            (watchItem) => watchItem.seasonNumber !== variables.seasonNumber,
          );
          console.log({ oldWatchItems, newWatchItems });
          if (
            deletedEpisodesCount !==
            oldWatchItems.length - newWatchItems.length
          ) {
            queryClient.invalidateQueries({
              queryKey: ["history-item", historyItemId],
              exact: true,
            });
            return;
          }
          return {
            ...prevResponse,
            data: {
              historyItem: {
                ...oldHistoryItem,
                showProgress,
                watchItems: newWatchItems,
              },
            },
          };
        },
      );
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
    onSuccess: (data, variables) => {
      if (!data) return;
      const {
        historyItem,
        deletedEpisodes,
        historyItemDeleted,
        updatedShowProgress,
      } = data.data;
      console.log(data);
      const mediaData = historyItem?.media;
      console.log(variables.seasonNumber, variables.episodeNumber);
      if (
        !mediaData ||
        !historyItem ||
        !deletedEpisodes ||
        deletedEpisodes.length === 0
      )
        return;
      if (historyItemDeleted) {
        removeHistoryItemFromCache(queryClient, historyItem.id);
        return;
      }

      queryClient.setQueryData(["history-item", historyItem.id], (oldData) => {
        if (!oldData) return oldData;
        const historyItem = oldData.data?.historyItem;
        if (!historyItem) return oldData;
        console.log(historyItem.watchItems);
        console.log({
          ...oldData,
          data: {
            historyItem: {
              ...historyItem,
              ...(updatedShowProgress && {
                showProgress: updatedShowProgress,
              }),
              watchItems: historyItem.watchItems.filter(
                (watchItem) =>
                  !(
                    watchItem.seasonNumber === variables.seasonNumber &&
                    watchItem.episodeNumber === variables.episodeNumber
                  ),
              ),
            },
          },
        });
        return {
          ...oldData,
          data: {
            historyItem: {
              ...historyItem,
              ...(updatedShowProgress && {
                showProgress: updatedShowProgress,
              }),
              watchItems: historyItem.watchItems.filter(
                (watchItem) =>
                  !(
                    watchItem.seasonNumber === variables.seasonNumber &&
                    watchItem.episodeNumber === variables.episodeNumber
                  ),
              ),
            },
          },
        };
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
