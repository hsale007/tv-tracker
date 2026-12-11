import { useEffect, useMemo } from "react";
import { useGetHistory } from "./history/useGetHistory";
import { useUserLists } from "./userLists/useUserLists";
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

  // console.log("creating map for the first time");

  // const previousLists = useRef(userHistory);

  // console.log(
  //   "same lists?",
  //   previousLists.current === userHistory,
  //   previousLists.current,
  //   userHistory,
  // );

  // previousLists.current = userHistory;

  const userLibraryMap = useMemo(() => {
    const map = new Map();
    if (userLists.data)
      userLists.data.data.userLists.forEach((list) =>
        list.listItems.forEach((item) =>
          addToUserLibrary(item.media.tmdbId, item.media.type, list.slug, map),
        ),
      );

    if (userHistory.data)
      userHistory.data.data.historyItems.forEach((item) =>
        addToUserLibrary(
          item.media.tmdbId,
          item.media.type,
          "history",
          map,
          item.media.type === "movie" ? true : item.showProgress?.caughtUp,
          item.id,
        ),
      );
    return map;
  }, [userHistory.data, userLists.data]);

  // useEffect(() => {
  //   console.log("userHistory.data changed");
  // }, [userHistory.data]);

  // useEffect(() => {
  //   console.log("userLists.data changed");
  // }, [userLists.data]);

  // useEffect(() => {
  //   console.log("userLibraryMap changed");
  // }, [userLibraryMap]);

  return {
    userLibraryMap,
    isLoading: userLists.isLoading || userHistory.isLoading,
    isError: userLists.isError || userHistory.isError,
    error: userLists.error ?? userHistory.error,
  };
}

export function useGetMediaLists(tmdbId, type) {
  const userLibrary = useUserLibrary();
  const foundLists =
    userLibrary.userLibraryMap?.get(mediaLibraryKey(tmdbId, type)) ?? {};
  return {
    watchlist: foundLists.watchlist ?? false,
    favorites: foundLists.favorites ?? false,
    history: foundLists.history ?? { isInHistory: false },
  };
}
