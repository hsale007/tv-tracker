import { useMemo } from "react";
import { useGetHistory } from "./history/useGetHistory";
import { useUserLists } from "./useUserLists";
import { useRef } from "react";

const mediaLibraryKey = (tmdbId, type) => {
  return `${tmdbId}-${type}`;
};

const addToUserLibrary = (
  tmdbId,
  type,
  slug,
  library,
  status = null,
  historyItemId,
) => {
  const key = mediaLibraryKey(tmdbId, type);
  if (!library.has(key)) library.set(key, {});
  if (slug === "history" || status !== null) {
    library.get(key)[slug] = {
      isInHistory: true,
      status: status ? "completed" : "partial",
      id: historyItemId,
    };
  } else library.get(key)[slug] = true;
};

export default function useUserLibrary() {
  const userLists = useUserLists();
  const userHistory = useGetHistory();
  console.log(userLists);
  console.log({ userHistory });

  // console.log("creating map for the first time");

  // const previousLists = useRef(userHistory);

  // console.log(
  //   "same lists?",
  //   previousLists.current === userHistory,
  //   previousLists.current,
  //   userHistory,
  // );

  // previousLists.current = userHistory;

  console.log(userLists);

  const userLibraryMap = new Map();
  if (!userLists.isLoading && !userLists.isError)
    userLists.data.data.userLists.forEach((list) =>
      list.listItems.forEach((item) =>
        addToUserLibrary(
          item.media.tmdbId,
          item.media.type,
          list.slug,
          userLibraryMap,
        ),
      ),
    );

  if (!userHistory.isLoading && !userHistory.isError)
    userHistory.data.data.historyItems.forEach((item) =>
      addToUserLibrary(
        item.media.tmdbId,
        item.media.type,
        "history",
        userLibraryMap,
        item.media.type === "movie" ? true : item.showProgress?.caughtUp,
        item.id,
      ),
    );

  return {
    userLibraryMap,
    isLoading: userLists.isLoading || userHistory.isLoading,
    isError: userLists.isError || userHistory.isError,
    error: userLists.error ?? userHistory.error,
  };
}

export function useGetMediaLists(tmdbId, type) {
  const userLibrary = useUserLibrary();
  if (userLibrary.isLoading) return null;
  const foundLists =
    userLibrary.userLibraryMap.get(mediaLibraryKey(tmdbId, type)) || {};
  const mediaLists = {
    watchlist: foundLists.watchlist ?? false,
    favorites: foundLists.favorites ?? false,
    history: foundLists.history ?? { isInHistory: false },
  };
  return mediaLists;
}
