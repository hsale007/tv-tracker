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

const updateNextUpCache = ({ queryClient, showProgress, mediaItem }) => {
  queryClient.setQueryData(["next-up"], (oldData) => {
    if (!oldData?.pages?.length) return oldData;
    const pages = oldData.pages.map((page) => ({
      ...page,
      data: {
        ...page.data,
        nextUpItems: page.data?.nextUpItems.filter(
          (item) => item.id !== showProgress.id,
        ),
      },
    }));

    if (showProgress.nextEpisodeId)
      pages[0].data.nextUpItems.unshift({ ...showProgress, media: mediaItem });

    return {
      ...oldData,
      pages,
    };
  });
};

const updateRecentlyWatchedCache = ({
  queryClient,
  newWatchItems,
  mediaItem,
}) => {
  console.log({ newWatchItems });
  const before = queryClient.getQueryData(["recently-watched"]);
  queryClient.setQueryData(["recently-watched"], (oldData) => {
    if (!oldData?.pages?.length) return;
    console.log(oldData);
    const pages = [...oldData.pages];

    const totalPages = pages.length;
    let currPage = 0;
    let lastCopiedPage = -1;
    let i = 0,
      j = 0;

    while (currPage < totalPages && i < newWatchItems.length) {
      const newItem = newWatchItems[i];
      const currItem = pages[currPage].data.recentlyWatchedItems[j];

      if (j === pages[currPage].data.recentlyWatchedItems.length) {
        j = 0;
        currPage++;
      } else if (
        new Date(newItem.watchedAt).getTime() >=
        new Date(currItem.watchedAt).getTime()
      ) {
        if (lastCopiedPage !== currPage) {
          pages[currPage] = {
            ...pages[currPage],
            data: {
              ...pages[currPage].data,
              recentlyWatchedItems: [
                ...pages[currPage].data.recentlyWatchedItems,
              ],
            },
          };
        }

        pages[currPage].data.recentlyWatchedItems.splice(j, 0, {
          ...newItem,
          media: mediaItem,
        });
        j++;
        i++;
      } else j++;
    }

    return {
      ...oldData,
      pages,
    };
  });
  const after = queryClient.getQueryData(["recently-watched"]);
  console.log(before === after);
};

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
  showProgress,
}) => {
  queryClient.setQueryData(["history-item", historyItem.id], (prevData) => {
    const oldHistoryItem = prevData?.data?.historyItem;
    return {
      ...prevData,
      data: {
        historyItem: {
          ...historyItem,
          ...(type !== "movie" &&
            showProgress && {
              showProgress,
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

const syncAddToHistoryCache = ({
  queryClient,
  historyItem,
  newWatchItems,
  showProgress,
  type,
  removedFromWatchlist,
  watchlistItemId,
}) => {
  addHistoryItemToCache({ queryClient, historyItem });
  addWatchItemsToHistoryCache({
    queryClient,
    historyItem,
    newWatchItems,
    historyItem,
    showProgress,
    type,
  });
  if (removedFromWatchlist)
    removeMediaFromWatchlistCache({
      queryClient,
      watchlistItemId,
    });

  updateRecentlyWatchedCache({
    queryClient,
    newWatchItems,
    mediaItem: historyItem.media,
  });

  updateNextUpCache({
    queryClient,
    showProgress,
    mediaItem: historyItem.media,
  });
};

function useAddMediaToHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: addMediaToHistory,
    onSuccess: (response) => {
      const historyItem = response?.data?.historyItem;
      const mediaItem = historyItem?.media;
      if (!historyItem || !mediaItem) return;
      const type = mediaItem.type;
      const newWatchItems = response.data?.watchItems;
      const showProgress = response.data?.showProgress;
      type === "show"
        ? successToast(`Marked all episodes of "${mediaItem.title}" as watched`)
        : successToast(`Marked "${mediaItem.title}" as watched`);
      syncAddToHistoryCache({
        queryClient,
        historyItem,
        newWatchItems,
        historyItem,
        showProgress,
        type,
        removedFromWatchlist: response.data?.removedFromWatchlist,
        watchlistItemId: response.data?.watchlistItemId,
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
      const {
        historyItem,
        showProgress,
        watchItems: newWatchItems,
      } = response?.data || {};
      const mediaItem = historyItem?.media;
      if (!historyItem || !newWatchItems) return;
      successToast(
        `Marked all aired episodes of Season ${variables.seasonNumber} as watched`,
      );
      syncAddToHistoryCache({
        queryClient,
        historyItem,
        newWatchItems,
        historyItem,
        showProgress,
        type: "season",
        removedFromWatchlist: response.data?.removedFromWatchlist,
        watchlistItemId: response.data?.watchlistItemId,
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
    onSuccess: (response) => {
      const {
        historyItem,
        watchItems: newWatchItems,
        showProgress,
      } = response?.data || {};
      if (!historyItem || !newWatchItems || newWatchItems.length === 0) return;
      successToast(`Marked ${newWatchItems[0].title} as watched`);
      syncAddToHistoryCache({
        queryClient,
        historyItem,
        newWatchItems,
        historyItem,
        showProgress,
        type: "episode",
        removedFromWatchlist: response.data?.removedFromWatchlist,
        watchlistItemId: response.data?.watchlistItemId,
      });
    },
    onError: (error, variables) => {
      console.error(error);
      if (error.code && error.message) {
        errorToast(error.message);
        return;
      }
      console.error(error);
      errorToast("Could not add episode to history");
    },
  });
  return { mutate, isPending, error, isError };
}

function useAddEpisodeThroughToHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: addEpisodeThroughToHistory,
    onSuccess: (response, variables) => {
      const {
        historyItem,
        watchItems: newWatchItems,
        showProgress,
      } = response?.data || {};
      if (!historyItem || !newWatchItems || newWatchItems.length === 0) return;
      successToast(
        `All aired episodes until ${newWatchItems[0].title} have been marked as watched`,
      );
      syncAddToHistoryCache({
        queryClient,
        historyItem,
        newWatchItems,
        showProgress,
        type: "episodes-through",
        removedFromWatchlist: response.data?.removedFromWatchlist,
        watchlistItemId: response?.data.watchlistItemId,
      });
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
