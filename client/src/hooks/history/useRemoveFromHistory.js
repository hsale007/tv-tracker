import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  removeEpisodeFromHistory,
  removeEpisodeWatchEvent,
  removeMediaFromHistory,
  removeMovieWatchEvent,
  removeSeasonFromHistory,
} from "../../api/userHistory";
import { errorToast, successToast } from "../../helpers/toast";
import { updateNextUpCache } from "./historyCacheHelpers";

const removeHistoryItemFromCache = ({ queryClient, historyItemId }) => {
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

const removeRecentlyWatchedItemsFromCache = ({ queryClient, shouldRemove }) => {
  const updatedData = queryClient.setQueryData(
    ["recently-watched"],
    (oldData) => {
      if (!oldData?.pages.length) return oldData;
      const pages = [...oldData.pages].map((page) => ({
        ...page,
        data: {
          ...page.data,
          recentlyWatchedItems: page.data.recentlyWatchedItems.filter(
            (item) => !shouldRemove(item),
          ),
        },
      }));
      return {
        ...oldData,
        pages,
      };
    },
  );

  const firstPage = updatedData?.pages[0];
  const lastPage = updatedData?.pages.at(-1);

  if (
    firstPage &&
    firstPage.data.recentlyWatchedItems.length === 0 &&
    (updatedData.pages.some(
      (page) => page.data.recentlyWatchedItems.length > 0,
    ) ||
      lastPage.data.nextCursor != null)
  )
    queryClient.invalidateQueries({
      queryKey: ["recently-watched"],
      exact: true,
    });
};

// removes full watches (not plays)
const removeWatchedEpisodesFromHistory = ({
  queryClient,
  historyItemId,
  showProgress,
  shouldRemove,
}) => {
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
          watchItems: oldWatchItems.filter(
            (watchItem) => !shouldRemove(watchItem),
          ),
        },
      },
    };
  });
};

const syncRemoveFromHistoryCache = ({
  queryClient,
  historyItemId,
  shouldRemove,
  historyItemDeleted,
  type,
  showProgress,
  mediaItem,
  needToUpdateNextUp,
}) => {
  if (historyItemDeleted)
    removeHistoryItemFromCache({ queryClient, historyItemId });

  if (type !== "movie" || needToUpdateNextUp) {
    updateNextUpCache({ queryClient, mediaItem, showProgress, historyItemId });
  }

  removeRecentlyWatchedItemsFromCache({
    queryClient,
    shouldRemove,
  });

  if (type === "season" || type === "episode")
    removeWatchedEpisodesFromHistory({
      queryClient,
      historyItemId,
      showProgress,
      shouldRemove,
    });
};

function useRemoveMediaFromHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: removeMediaFromHistory,
    onSuccess: (response, variables) => {
      const { historyItemId } = response?.data;
      if (!historyItemId) return;
      if (variables.type === "show")
        successToast(
          `Removed all episodes of "${variables.title}" from history`,
        );
      else if (variables.type === "movie")
        successToast(`Removed "${variables.title}" from history`);

      syncRemoveFromHistoryCache({
        queryClient,
        historyItemId,
        shouldRemove: (item) => item.historyItemId === historyItemId,
        historyItemDeleted: true,
        type: variables.type,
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
        mediaItem,
        deletedEpisodesCount,
      } = response?.data;
      if (!historyItemId) return;

      successToast(
        `Removed all watched episodes from Season ${variables.seasonNumber}`,
      );

      syncRemoveFromHistoryCache({
        queryClient,
        historyItemId,
        historyItemDeleted,
        shouldRemove: (item) =>
          item.historyItemId === historyItemId &&
          item.seasonNumber === variables.seasonNumber,
        type: "season",
        seasonNumber: variables.seasonNumber,
        showProgress,
        mediaItem,
      });
    },
    onError: (error) => {
      console.error(error);
      if (error.code && error.message) {
        errorToast(error.message);
        return;
      }
      errorToast("Could not remove season from history");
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
        mediaItem,
        deletedEpisodesCount,
      } = response?.data;

      if (!historyItemId) return;

      syncRemoveFromHistoryCache({
        queryClient,
        historyItemId,
        historyItemDeleted,
        shouldRemove: (item) =>
          item.historyItemId === historyItemId &&
          item.seasonNumber === variables.seasonNumber &&
          item.episodeNumber === variables.episodeNumber,
        type: "episode",
        showProgress,
        mediaItem,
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
    onSuccess: (response, variables) => {
      if (!response) return;
      const {
        historyItemId,
        historyItemDeleted,
        episodeBecameUnwatched,
        showProgress,
        mediaItem,
      } = response.data;

      if (historyItemDeleted) {
        removeHistoryItemFromCache({ queryClient, historyItemId });
        return;
      }

      syncRemoveFromHistoryCache({
        queryClient,
        historyItemId,
        historyItemDeleted,
        shouldRemove: (item) => item.id === variables.watchItemId,
        type: "episode",
        showProgress,
        mediaItem,
        needToUpdateNextUp: episodeBecameUnwatched,
      });
    },
    onError: (error) => {
      console.error(error);
    },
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
