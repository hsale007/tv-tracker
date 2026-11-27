import {
  useMutation,
  useMutationState,
  useQueryClient,
} from "@tanstack/react-query";
import {
  addEpisodeThroughToHistory,
  addEpisodeToHistory,
  addMediaToHistory,
  addSeasonToHistory,
  removeEpisodeFromHistory,
  removeEpisodeWatchEvent,
  removeMediaFromHistory,
  removeMovieWatchEvent,
  removeSeasonFromHistory,
} from "../api/userHistory";
import { errorToast, successToast } from "../helpers/toast";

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

// TODO : SEPERATE SHOW/MOVIE...
const onAddShowSuccess = (data) => {
  const historyItem = data.data?.historyItem;
  const mediaItem = historyItem?.media;
  successToast(`Marked all episodes of "${mediaItem.title}" as watched`);
};

const onAddMovieSuccess = (data) => {
  const historyItem = data.data?.historyItem;
  const mediaItem = historyItem?.media;
  successToast(`Marked "${mediaItem.title}" as watched`);
};

const addWatchItemsToHistory = (oldWatchItems, newWatchItems) => {
  if (!oldWatchItems) return newWatchItems;
  if (!newWatchItems) return oldWatchItems;
  console.log("in here: ", { oldWatchItems, newWatchItems });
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
    const historyItems = prevHistoryItems.data.historyItems;
    const isInHistory = historyItems.find(
      (item) => item.id === historyItem?.id,
    );
    if (!historyItem || isInHistory) return prevHistoryItems;
    return {
      ...prevHistoryItems,
      data: {
        historyItems: [...prevHistoryItems.data.historyItems, historyItem],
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
          ...(type === "show" &&
            data.data?.updatedShowProgress && {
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

function useAddMediaToHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: addMediaToHistory,
    onSuccess: (data) => {
      const historyItem = data.data?.historyItem;
      const mediaItem = historyItem?.media;
      if (!historyItem || !mediaItem) return;
      const type = mediaItem.type;
      const newWatchItems = data.data?.watchItems;
      const updatedShowProgress = data.data?.showProgress;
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
    },
    onError: (error) => {
      if (error.code && error.message) {
        errorToast(error.message);
        return;
      }
      console.error(error);
      errorToast("Could not add to history");
    },
  });

  return { mutate, isPending, error, isError };
}

function useAddSeasonToHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: addSeasonToHistory,
    onSuccess: (data, variables) => {
      const {
        historyItem,
        updatedShowProgress,
        watchItems: newWatchItems,
      } = data?.data || {};
      console.log(data);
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
    },
    onError: (error) => {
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
    onSuccess: (data) => console.log(data),
    onError: (error) => console.error(error),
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
  useAddMediaToHistory,
  useAddSeasonToHistory,
  useAddEpisodeToHistory,
  useAddEpisodeThroughToHistory,
  useIsEpisodePending,
  useRemoveMediaFromHistory,
  useRemoveSeasonFromHistory,
  useRemoveEpisodeFromHistory,
  useRemoveEpisodeWatchEvent,
  useRemoveMovieWatchEvent,
};
