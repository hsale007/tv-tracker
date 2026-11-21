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
    console.log(oldData);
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

function useAddMediaToHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: addMediaToHistory,
    onSuccess: (data) => {
      const historyItem = data.data?.historyItem;
      const mediaItem = historyItem?.media;
      if (!historyItem || !mediaItem) return;
      const type = mediaItem.type;
      const watchItems =
        type === "show" ? data.data?.watchItems : [data.data?.watchItem];
      type === "show"
        ? successToast(`Marked all episodes of "${mediaItem.title}" as watched`)
        : successToast(`Marked "${mediaItem.title}" as watched`);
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
      queryClient.setQueryData(["history-item", historyItem.id], (prevData) => {
        const historyItem = prevData?.data?.historyItem;
        if (!historyItem) return prevData;
        return {
          ...prevData,
          data: {
            historyItem: {
              ...historyItem,
              watchItems: [...historyItem.watchItems, ...watchItems],
            },
          },
        };
      });
    },
    onError: (error) => {
      console.log(error.code);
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
    onSuccess: (data) => {
      const historyItem = data.data?.historyItem;
      const mediaItem = historyItem?.media;
      successToast(`Marked all aired episodes as watched`);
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
      console.log(data);
      const historyItem = data.data?.historyItem;
      const mediaItem = historyItem?.media;
      const watchItem = data.data?.watchItem;
      successToast(
        `Marked ${mediaItem.title} Season ${watchItem.seasonNumber} Episode ${watchItem.episodeNumber} as watched`,
      );
      queryClient.setQueryData(
        ["watched-episodes", historyItem.id],
        (prevWatchedEpisodesData) => {
          const prevWatchedEpisodes =
            prevWatchedEpisodesData?.data?.watchedEpisodes;
          if (!prevWatchedEpisodes) {
            return prevWatchedEpisodesData;
          }

          const isEpisodeAlreadyWatched = prevWatchedEpisodes.find(
            (episodeId) => episodeId === watchItem.episodeId,
          );

          if (isEpisodeAlreadyWatched) return prevWatchedEpisodesData;

          return {
            ...prevWatchedEpisodesData,
            data: {
              watchedEpisodes: [...prevWatchedEpisodes, watchItem.episodeId],
            },
          };
        },
      );
    },
  });
  return { mutate, isPending, error, isError };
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

function useAddEpisodeThroughToHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: addEpisodeThroughToHistory,
    onSuccess: (data, variables) => {
      console.log(data);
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
          console.log(addedEpisodes);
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
    onSuccess: (data) => {
      console.log(data);
      const historyItem = data?.data?.historyItem;
      const mediaData = historyItem?.media;
      const deletedEpisodes = data?.data?.deletedEpisodes;
      if (!mediaData || !deletedEpisodes || deletedEpisodes.length === 0)
        return;
      queryClient.setQueryData(
        ["watched-episodes", historyItem.id],
        (prevWatchedEpisodes) => {
          console.log(prevWatchedEpisodes);
          const watchedEpisodes = prevWatchedEpisodes.data?.watchedEpisodes;
          const removedEpisodesSet = new Set(
            deletedEpisodes.map((item) => item.episodeId),
          );
          if (!watchedEpisodes) return prevWatchedEpisodes;
          return {
            ...prevWatchedEpisodes,
            data: {
              watchedEpisodes: watchedEpisodes.filter(
                (id) => !removedEpisodesSet.has(id),
              ),
            },
          };
        },
      );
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
      console.log(data);
      const {
        episodeWatch: deletedItem,
        historyItemDeleted,
        episodeBecameUnwatched,
        updatedShowProgress,
      } = data.data;
      if (!deletedItem) return;
      console.log(deletedItem);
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
            console.log("inhere");
            if (!prevData) return;
            const prevWatchedEpisodes = prevData.data?.watchedEpisodes;
            if (!prevWatchedEpisodes) return;
            console.log(prevWatchedEpisodes);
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
          console.log(prevEpisodeWatches);
          const watchEvents = prevEpisodeWatches?.data?.watchItems;
          console.log(watchEvents);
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
      console.log(data);
      const deletedWatchItem = data?.data?.watchItem;
      if (!deletedWatchItem) return;
      if (data?.data?.historyItemDeleted) {
        console.log("in here");
        removeHistoryItemFromCache(queryClient, deletedWatchItem.historyItemId);
        return;
      }
      queryClient.setQueryData(
        ["history-item", deletedWatchItem.historyItemId],
        (oldData) => {
          console.log(oldData);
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
  useIsEpisodePending,
  useRemoveMediaFromHistory,
  useRemoveSeasonFromHistory,
  useRemoveEpisodeFromHistory,
  useAddEpisodeThroughToHistory,
  useRemoveEpisodeWatchEvent,
  useRemoveMovieWatchEvent,
};
