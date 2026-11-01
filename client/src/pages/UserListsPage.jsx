import { useState, useEffect } from "react";
import useAuth from "../hooks/useAuth";
import { useUserLists } from "../hooks/useUserLists";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import ListsSection from "../components/lists/ListRows/ListsSection";
import useUserHistory from "../hooks/useUserHistory";
import HistoryListRow from "../components/history/HistoryListRow";

export default function UserListsPage() {
  const userLists = useUserLists();
  const userHistory = useUserHistory();
  const userAuth = useAuth();
  const [localStorageKey, setLocalStorageKey] = useState("");
  useEffect(() => {
    if (!userLists.isLoading && localStorageKey === "")
      setLocalStorageKey(
        `userListRowPrefs_${userAuth.data?.data?.user?.id || "guest"}`,
      );
  }, [userLists.isLoading]);

  if (userLists.isLoading || userHistory.isLoading)
    return <LoadingSpinnerPage />;
  console.log(userLists);
  console.log(userHistory);
  return (
    <>
      {localStorageKey && !userLists.isLoading && (
        <ListsSection
          localStorageKey={localStorageKey}
          lists={userLists.data?.data}
          getLink={(list) => `/lists/me/${list.slug}`}
        />
      )}
      {/* {localStorageKey && !userHistory.isLoading && !userLists.isLoading && (
        <ListsSection
          localStorageKey={localStorageKey}
          lists={userHistory.data?.data}
          getLink={() => "/"}
        />
      )} */}
      {localStorageKey && !userHistory.isLoading && !userLists.isLoading && (
        <HistoryListRow
          history={userHistory.data?.data}
          getLink={(list) => `/lists/me/${list.slug}`}
          localStorageKey={localStorageKey}
          userLists={userLists.data?.data}
        />
      )}
    </>
  );
}
