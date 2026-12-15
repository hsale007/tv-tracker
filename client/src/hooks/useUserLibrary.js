import { useMemo } from "react";
import { useUserLibrary } from "../contexts/UserLibraryProvider";

const mediaLibraryKey = ({ mediaType, tmdbId }) => {
  return `${mediaType}-${tmdbId}`;
};

const addToUserLibrary = ({
  tmdbId,
  mediaType,
  listSlug,
  library,
  status = null,
  itemId,
}) => {
  const key = mediaLibraryKey({ mediaType, tmdbId });
  if (!library.has(key)) library.set(key, {});
  if (listSlug === "history") {
    library.get(key)[listSlug] = {
      isInHistory: true,
      status: status ? "completed" : "partial",
      id: itemId,
    };
  } else
    library.get(key)[listSlug] = {
      isInList: true,
      id: itemId,
    };
};

export default function useUserLibraryMap(userLists, userHistory) {
  console.log({ userHistory });
  const userLibraryMap = useMemo(() => {
    const map = new Map();
    console.log("we need to update the map");
    const lists = userLists.data?.data?.userLists;
    if (lists && lists.length > 0)
      lists.forEach((list) =>
        list.listItems.forEach((item) =>
          addToUserLibrary({
            tmdbId: item.media.tmdbId,
            mediaType: item.media.type,
            listSlug: list.slug,
            library: map,
            itemId: item.id,
          }),
        ),
      );

    if (userHistory.data)
      userHistory.data.data.historyItems.forEach((item) =>
        addToUserLibrary({
          tmdbId: item.media.tmdbId,
          mediaType: item.media.type,
          listSlug: "history",
          library: map,
          status:
            item.media.type === "movie" ? true : item.showProgress?.caughtUp,
          itemId: item.id,
        }),
      );
    return map;
  }, [userHistory.data, userLists.data]);

  return userLibraryMap;
}

export function useGetMediaLibrary({ mediaType, tmdbId }) {
  const { userLibraryMap, hasListsData, hasHistoryData, isGuest } =
    useUserLibrary();
  if (isGuest) return null;
  const foundLists =
    userLibraryMap?.get(mediaLibraryKey({ mediaType, tmdbId })) ?? {};
  return {
    watchlist: hasListsData
      ? (foundLists.watchlist ?? { isInList: false })
      : null,
    favorites: hasListsData
      ? (foundLists.favorites ?? { isInList: false })
      : null,
    history: hasHistoryData
      ? (foundLists.history ?? { isInList: false })
      : null,
  };
}
