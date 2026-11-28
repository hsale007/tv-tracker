import { useState, useEffect } from "react";
import useAuth from "../hooks/useAuth";
import { useUserLists } from "../hooks/useUserLists";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import ListsSection from "../components/lists/ListRows/ListsSection";
import HistoryListRow from "../components/history/HistoryListRow";
import { useGetRecentlyWatched } from "../hooks/history/useGetHistory";

export default function UserListsPage() {
  const userLists = useUserLists();
  const recentlyWatched = useGetRecentlyWatched();
  const userAuth = useAuth();
  const [localStorageKey, setLocalStorageKey] = useState("");
  useEffect(() => {
    if (!userLists.isLoading && localStorageKey === "")
      setLocalStorageKey(
        `userListRowPrefs_${userAuth.data?.data?.user?.id || "guest"}`,
      );
  }, [userLists.isLoading]);

  if (userLists.isLoading || recentlyWatched.isLoading)
    return <LoadingSpinnerPage />;
  return (
    <>
      {localStorageKey && !userLists.isLoading && (
        <ListsSection
          localStorageKey={localStorageKey}
          lists={userLists.data?.data}
          getLink={(list) => `/lists/me/${list.slug}`}
        />
      )}
      {/* {localStorageKey && !recentlyWatched.isLoading && !userLists.isLoading && (
        <ListsSection
          localStorageKey={localStorageKey}
          lists={recentlyWatched.data?.data}
          getLink={() => "/"}
        />
      )} */}
      {localStorageKey &&
        !recentlyWatched.isLoading &&
        !userLists.isLoading && (
          <HistoryListRow
            history={recentlyWatched.data?.data}
            getLink={(list) => `/lists/me/${list.slug}`}
            localStorageKey={localStorageKey}
            userLists={userLists.data?.data}
          />
        )}
    </>
  );
}
