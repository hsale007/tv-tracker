import { createContext, useContext, useMemo } from "react";
import { useUserLists } from "../hooks/userLists/useUserLists";
import { useGetHistory } from "../hooks/history/useGetHistory";
import useUserLibraryMap from "../hooks/useUserLibrary";
import useUserAuth from "../hooks/useUserAuth";

export const UserLibraryContext = createContext();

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
      hasHistoryData: userHistory.data?.data?.userHistory != null,
      isGuest: user != null,
    }),
    [userLibraryMap, userHistory.data, userLists.data],
  );

  return (
    <UserLibraryContext.Provider value={value}>
      {children}
    </UserLibraryContext.Provider>
  );
}

export function useUserLibrary() {
  const context = useContext(UserLibraryContext);
  console.log({ context });
  if (context == null) {
    throw new Error("this is not supposed to be happening");
  }
  return context;
}
