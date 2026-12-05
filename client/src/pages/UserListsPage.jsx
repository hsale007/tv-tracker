import { useState, useEffect } from "react";
import useUserAuth from "../hooks/useUserAuth";
import { useUserLists } from "../hooks/useUserLists";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import ListsSection from "../components/lists/ListRows/ListsSection";
import HistoryListRow from "../components/history/HistoryListRow";
import {
  useGetRecentlyWatched,
  useGetUpNextEpisodes,
} from "../hooks/history/useGetHistory";

export default function UserListsPage() {
  const userLists = useUserLists();
  const recentlyWatched = useGetRecentlyWatched();
  const nextUp = useGetUpNextEpisodes();
  const userAuth = useUserAuth();
  const [localStorageKey, setLocalStorageKey] = useState("");
  useEffect(() => {
    if (!userLists.isLoading && localStorageKey === "")
      setLocalStorageKey(
        `userListRowPrefs_${userAuth.data?.data?.user?.id || "guest"}`,
      );
  }, [userLists.isLoading]);

  if (userLists.isLoading || recentlyWatched.isLoading || nextUp.isLoading)
    return <LoadingSpinnerPage />;

  console.log({ recentlyWatched, nextUp });

  return (
    <>
      {localStorageKey && !nextUp.isLoading && (
        <HistoryListRow
          historyItems={nextUp.data?.pages[0]?.data.nextUpItems ?? []}
          historyKey={"next-up"}
          historyTitle={"Next Up"}
          localStorageKey={localStorageKey}
        />
      )}
      {localStorageKey && !userLists.isLoading && (
        <ListsSection
          localStorageKey={localStorageKey}
          lists={userLists.data?.data?.userLists ?? []}
          getLink={(list) => `/lists/me/${list.slug}`}
        />
      )}
      {localStorageKey && !recentlyWatched.isLoading && (
        <HistoryListRow
          historyItems={
            recentlyWatched.data?.pages[0].data.recentlyWatchedItems ?? []
          }
          historyKey={"recently-watched"}
          historyTitle={"Recently Watched"}
          localStorageKey={localStorageKey}
        />
      )}
    </>
  );
}
