import { useMemo } from "react";
import { mediaLibraryKey } from "../utils/mediaLibraryKey";
import { useGetHistory } from "./useUserHistory";
import { useUserLists } from "./useUserLists";
import { useRef } from "react";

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
      inHistory: true,
      status: status ? "completed" : "partial",
      id: historyItemId,
    };
  } else library.get(key)[slug] = true;
};

export default function useUserLibrary() {
  const userLists = useUserLists();
  const userHistory = useGetHistory();

  console.log("creating map for the first time");

  const previousLists = useRef(userHistory);

  console.log(
    "same lists?",
    previousLists.current === userHistory,
    previousLists.current,
    userHistory,
  );

  previousLists.current = userHistory;

  const userLibraryMap = useMemo(() => {
    console.log("need to create map again");

    const map = new Map();
    if (!userLists.isLoading & !userLists.isError)
      userLists.data.data.forEach((list) =>
        list.listItems.forEach((item) =>
          addToUserLibrary(item.media.tmdbId, item.media.type, list.slug, map),
        ),
      );

    if (!userHistory.isLoading & !userHistory.isError)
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
  }, [userLists, userHistory]);

  return {
    userLibraryMap,
    isLoading: userLists.isLoading || userHistory.isLoading,
    isError: userLists.isError || userHistory.isError,
    error: userLists.error ?? userHistory.error,
  };
}
