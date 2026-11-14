import {
  useMutation,
  useMutationState,
  useQueryClient,
} from "@tanstack/react-query";
import {
  addEpisodeToHistory,
  addMediaToHistory,
  addSeasonToHistory,
  removeMediaFromHistory,
  removeSeasonFromHistory,
} from "../api/userHistory";
import { successToast } from "../helpers/toast";

function useAddMediaToHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: addMediaToHistory,
    onSuccess: (data) => {
      const historyItem = data.data?.historyItem;
      const mediaItem = historyItem?.media;
      mediaItem.type === "show"
        ? successToast(`Marked all episodes of "${mediaItem.title}" as watched`)
        : successToast(`Marked "${mediaItem.title}" as watched`);
      queryClient.setQueryData(["history"], (prevHistoryItems) => {
        const historyItems = prevHistoryItems.data.historyItems;
        const isInHistory = historyItems.find(
          (item) => item.id === historyItem?.id,
        );
        if (!historyItem || isInHistory) return prevHistoryItems;
        console.log({
          ...prevHistoryItems,
          data: {
            historyItems: [...prevHistoryItems.data.historyItems, historyItem],
          },
        });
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
        console.log({
          ...prevHistoryItems,
          data: {
            historyItems: [...prevHistoryItems.data.historyItems, historyItem],
          },
        });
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
        ["watched-episodes", mediaItem.type, mediaItem.tmdbId],
        (prevWatchedEpisodesData) => {
          console.log(prevWatchedEpisodesData);
          const prevWatchedEpisodes =
            prevWatchedEpisodesData?.data?.watchedEpisodes;
          if (!prevWatchedEpisodes) {
            console.log("couldnt find it");
            return prevWatchedEpisodesData;
          }

          const isEpisodeAlreadyWatched = prevWatchedEpisodes.find(
            (episodeId) => episodeId === watchItem.episodeId,
          );

          if (isEpisodeAlreadyWatched) return prevWatchedEpisodesData;
          console.log("ADDING EPISODE TO CACHE: ", {
            ...prevWatchedEpisodesData,
            data: {
              watchedEpisodes: [...prevWatchedEpisodes, watchItem.episodeId],
            },
          });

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

function useRemoveMediaFromHistory() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: removeMediaFromHistory,
    onSuccess: (data) => {
      console.log(data);
      const deletedItem = data?.data?.item;
      if (!deletedItem) return;
      const mediaItem = deletedItem.media;
      if (mediaItem.type === "show")
        console.log(
          queryClient.getQueryData([
            "watched-episodes",
            mediaItem.type,
            mediaItem.tmdbId,
          ]),
        );
      queryClient.removeQueries({
        queryKey: ["watched-episodes", mediaItem.type, mediaItem.tmdbId],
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

export {
  useAddMediaToHistory,
  useAddSeasonToHistory,
  useAddEpisodeToHistory,
  useIsEpisodePending,
  useRemoveMediaFromHistory,
  useRemoveSeasonFromHistory,
};
