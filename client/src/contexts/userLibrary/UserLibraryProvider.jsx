import { useMemo } from "react";
import { useUserLists } from "../../hooks/userLists/useUserLists";
import { useGetHistory } from "../../hooks/history/useGetHistory";
import useUserLibraryMap from "../../hooks/useUserLibrary";
import useUserAuth from "../../hooks/useUserAuth";
import { UserLibraryContext } from "./UserLibraryContext";

export function UserLibraryProvider({ children }) {
  const userLists = useUserLists();
  const userHistory = useGetHistory();
  const userAuth = useUserAuth();
  const user = userAuth.data?.data?.user;
  const userLibraryMap = useUserLibraryMap(userLists, userHistory);

  const value = useMemo(
    () => ({
      userLibraryMap,
      hasListsData: userLists.data?.data?.userLists != null,
      hasHistoryData: userHistory.data?.data?.historyItems != null,
      isGuest: user === null,
    }),
    [user, userLibraryMap, userHistory.data, userLists.data],
  );

  return (
    <UserLibraryContext.Provider value={value}>
      {children}
    </UserLibraryContext.Provider>
  );
}
