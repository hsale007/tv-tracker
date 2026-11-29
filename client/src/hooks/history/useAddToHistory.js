import { errorToast, successToast } from "../../helpers/toast";
import {
  addEpisodeThroughToHistory,
  addEpisodeToHistory,
  addMediaToHistory,
  addSeasonToHistory,
} from "../../api/userHistory";

import {
  useMutation,
  useMutationState,
  useQueryClient,
} from "@tanstack/react-query";

const addWatchItemsToHistory = (oldWatchItems, newWatchItems) => {
  if (!oldWatchItems) return newWatchItems;
  if (!newWatchItems) return oldWatchItems;
  const merged = [];
  let i = 0,
    j = 0;

  while (i < oldWatchItems.length && j < newWatchItems.length) {
    const oldDate = new Date(oldWatchItems[i].watchedAt).getTime();
    const newDate = new Date(newWatchItems[j].watchedAt).getTime();
    if (oldDate > newDate) merged.push(oldWatchItems[i++]);
    else merged.push(newWatchItems[j++]);
  }
  return [...merged, ...oldWatchItems.slice(i), ...newWatchItems.slice(j)];
};

const addHistoryItemToCache = ({ queryClient, historyItem }) => {
  queryClient.setQueryData(["history"], (prevHistoryItems) => {
    const historyItems = prevHistoryItems?.data?.historyItems ?? [];
    const isInHistory = historyItems.find(
      (item) => item.id === historyItem?.id,
    );
    if (!historyItem || isInHistory) return prevHistoryItems;
    return {
      ...prevHistoryItems,
      data: {
        historyItems: [...historyItems, historyItem],
      },
    };
  });
};

const addWatchItemsToHistoryCache = ({
  queryClient,
  newWatchItems,
  type,
  historyItem,
  updatedShowProgress,
}) => {
  queryClient.setQueryData(["history-item", historyItem.id], (prevData) => {
    const oldHistoryItem = prevData?.data?.historyItem;
    return {
      ...prevData,
      data: {
        historyItem: {
          ...historyItem,
          ...(type !== "movie" &&
            updatedShowProgress && {
              showProgress: updatedShowProgress,
            }),
          watchItems: addWatchItemsToHistory(
            oldHistoryItem?.watchItems,
            newWatchItems,
          ),
        },
      },
    };
  });
};

const removeMediaFromWatchlistCache = ({ queryClient, watchlistItemId }) => {
  console.log(watchlistItemId);
  if (!watchlistItemId) {
    queryClient.invalidateQueries({ queryKey: ["user", "lists"], exact: true });
    return;
  }
  queryClient.setQueryData(["user", "lists"], (prevData) => {
    if (!prevData) return prevData;
    const { userLists } = prevData.data;
    if (!userLists) return prevData;
    const watchlist = userLists.find(({ slug }) => slug === "watchlist");
    if (!watchlist || watchlist.listItems?.length === 0) return prevData;
    const updatedWatchlist = {
      ...watchlist,
      listItems: watchlist.listItems.filter(({ id }) => id !== watchlistItemId),
    };
    return {
      ...prevData,
      data: {
        userLists: [
          ...userLists.filter(({ slug }) => slug !== "watchlist"),
          updatedWatchlist,
        ],
      },
    };
  });
};

function useAddMediaToHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: addMediaToHistory,
    onSuccess: (response) => {
      console.log(response);
      const historyItem = response?.data?.historyItem;
      const mediaItem = historyItem?.media;
      if (!historyItem || !mediaItem) return;
      const type = mediaItem.type;
      const newWatchItems = response.data?.watchItems;
      const updatedShowProgress = response.data?.showProgress;
      type === "show"
        ? successToast(`Marked all episodes of "${mediaItem.title}" as watched`)
        : successToast(`Marked "${mediaItem.title}" as watched`);
      addHistoryItemToCache({ queryClient, historyItem });
      addWatchItemsToHistoryCache({
        queryClient,
        historyItem,
        newWatchItems,
        historyItem,
        updatedShowProgress,
      });
      if (response.data?.removedFromWatchlist)
        removeMediaFromWatchlistCache({
          queryClient,
          watchlistItemId: response.data.watchlistItemId,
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

  return { mutate, isPending, error, isError };
}

function useAddSeasonToHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: addSeasonToHistory,
    onSuccess: (response, variables) => {
      console.log(response);
      const {
        historyItem,
        updatedShowProgress,
        watchItems: newWatchItems,
      } = response?.data || {};
      const mediaItem = historyItem?.media;
      if (!historyItem || !newWatchItems) return;
      successToast(
        `Marked all aired episodes of Season ${variables.seasonNumber} as watched`,
      );
      addHistoryItemToCache({ queryClient, historyItem });
      addWatchItemsToHistoryCache({
        queryClient,
        newWatchItems,
        type: "show",
        updatedShowProgress,
        historyItem,
      });
      if (response.data?.removedFromWatchlist)
        removeMediaFromWatchlistCache({
          queryClient,
          watchlistItemId: response.data.watchlistItemId,
        });
    },
    onError: (error) => {
      console.error(error);
      if (error.code && error.message) {
        errorToast(error.message);
        return;
      }
      console.error(error);
      errorToast("Could not add season to history");
    },
  });
  return { mutate, isPending, error, isError };
}

function useAddEpisodeToHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationKey: ["addEpisode"],
    mutationFn: addEpisodeToHistory,
    onSuccess: (data) => {
      const historyItem = data.data?.historyItem;
      const showProgress = data.data?.showProgress;
      const mediaItem = historyItem?.media;
      const watchItem = data.data?.watchItem;
      if (!watchItem) return;
      successToast(
        `Marked ${mediaItem.title} Season ${watchItem.seasonNumber} Episode ${watchItem.episodeNumber} as watched`,
      );

      queryClient.setQueryData(["history"], (oldData) => {
        const historyItems = oldData?.data.historyItems || [];
        const isInHistory = historyItems.find(
          (item) => item.id === historyItem.id,
        );
        if (isInHistory) return oldData;
        console.log({
          ...oldData,
          data: {
            historyItems: [
              ...historyItems,
              { ...historyItem, ...showProgress, ...mediaItem },
            ],
          },
        });
        return {
          ...oldData,
          data: {
            historyItems: [
              ...historyItems,
              { ...historyItem, ...showProgress, ...mediaItem },
            ],
          },
        };
      });

      queryClient.setQueryData(["history-item", historyItem.id], (oldData) => {
        const oldHistoryItem = oldData?.data?.historyItem;

        return {
          ...oldData,
          data: {
            historyItem: {
              ...historyItem,
              showProgress,
              watchItems: addWatchItem(watchItem, oldHistoryItem?.watchItems),
            },
          },
        };
      });

      // queryClient.setQueryData(
      //   ["watched-episodes", historyItem.id],
      //   (prevWatchedEpisodesData) => {
      //     const prevWatchedEpisodes =
      //       prevWatchedEpisodesData?.data?.watchedEpisodes;
      //     if (!prevWatchedEpisodes) {
      //       return prevWatchedEpisodesData;
      //     }

      //     const isEpisodeAlreadyWatched = prevWatchedEpisodes.find(
      //       (episodeId) => episodeId === watchItem.episodeId,
      //     );

      //     if (isEpisodeAlreadyWatched) return prevWatchedEpisodesData;
      //     console.log({
      //       ...prevWatchedEpisodesData,
      //       data: {
      //         watchedEpisodes: [...prevWatchedEpisodes, watchItem.episodeId],
      //       },
      //     });
      //     return {
      //       ...prevWatchedEpisodesData,
      //       data: {
      //         watchedEpisodes: [...prevWatchedEpisodes, watchItem.episodeId],
      //       },
      //     };
      //   },
      // );
    },
    onError: (error, variables) => {
      console.error(error);
      console.log(variables);
    },
  });
  return { mutate, isPending, error, isError };
}

function useAddEpisodeThroughToHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: addEpisodeThroughToHistory,
    onSuccess: (data, variables) => {
      const historyItem = data?.data?.historyItem;
      const mediaItem = historyItem?.media;
      const addedEpisodes = data?.data?.addedEpisodes;
      if (!mediaItem || !addedEpisodes) return;
      if (addedEpisodes.length === 0) {
        successToast(
          `All episodes until Season ${variables.seasonNumber} Episode ${variables.episodeNumber} have already been marked as watched`,
        );
        return;
      }
      successToast(
        `Marked all episodes until Season ${variables.seasonNumber} Episode ${variables.episodeNumber} as watched`,
      );
      queryClient.setQueryData(
        ["watched-episodes", historyItem.id],
        (prevWatchedEpisodesData) => {
          const prevWatchedEpisodes =
            prevWatchedEpisodesData?.data?.watchedEpisodes;
          if (!prevWatchedEpisodes) {
            return prevWatchedEpisodesData;
          }
          return {
            ...prevWatchedEpisodesData,
            data: {
              watchedEpisodes: [...prevWatchedEpisodes, ...addedEpisodes],
            },
          };
        },
      );
    },
    onError: (error) => console.error(error),
  });
  return { mutate, isPending, isError, error };
}

function useIsEpisodePending(tmdbId, seasonNumber, episodeNumber) {
  const pendingEpisodes = useMutationState({
    filters: {
      mutationKey: ["addEpisode"],
      status: "pending",
    },
    select: (mutation) => mutation.state.variables,
  });
  const isPending = pendingEpisodes.some(
    (pendingItem) =>
      pendingEpisodes.tmdbId === tmdbId &&
      pendingItem.episodeNumber === episodeNumber &&
      pendingItem.seasonNumber === seasonNumber,
  );
  return isPending;
}

export {
  useAddMediaToHistory,
  useAddSeasonToHistory,
  useAddEpisodeToHistory,
  useAddEpisodeThroughToHistory,
  useIsEpisodePending,
};
