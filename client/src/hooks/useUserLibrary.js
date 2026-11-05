import { useGetHistory } from "./useUserHistory";
import { useUserLists } from "./useUserLists";

const addToUserLibrary = (tmdbId, type, slug, library) => {
  const key = `${tmdbId}-${type}`;
  if (!library.has(key)) library.set(key, new Set());
  library.get(key).add(slug);
};

export default function useUserLibrary() {
  const userLists = useUserLists();
  const userHistory = useGetHistory();
  const userLibraryMap = new Map();
  console.log(userLists);
  if (!userLists.isLoading & !userLists.isError)
    userLists.data.data.forEach((list) =>
      list.listItems.forEach((item) =>
        addToUserLibrary(
          item.media.tmdbId,
          item.media.type,
          list.slug,
          userLibraryMap,
        ),
      ),
    );

  if (!userHistory.isLoading & !userHistory.isError)
    userHistory.data.data.historyItems.forEach((item) =>
      addToUserLibrary(
        item.media.tmdbId,
        item.media.type,
        "history",
        userLibraryMap,
      ),
    );
  return {
    userLibraryMap,
    isLoading: userLists.isLoading || userHistory.isLoading,
    isError: userLists.isError || userHistory.isError,
    error: userLists.error ?? userHistory.error,
  };
}
