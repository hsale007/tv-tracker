import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  addEpisodeToHistory,
  addMediaToHistory,
  addSeasonToHistory,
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
    mutationFn: addEpisodeToHistory,
    onSuccess: (data) => {
      console.log(data);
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

export { useAddMediaToHistory, useAddSeasonToHistory, useAddEpisodeToHistory };
