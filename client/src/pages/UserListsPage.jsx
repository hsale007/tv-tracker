import { useState, useEffect } from "react";
import useAuth from "../hooks/useAuth";
import useUserLists from "../hooks/useUserLists";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import { FaChevronCircleRight } from "react-icons/fa";
import ListMediaRows from "../components/ListMediaRows";

export default function UserListsPage() {
  const userLists = useUserLists();
  const userAuth = useAuth();
  const [localStorageKey, setLocalStorageKey] = useState("");
  useEffect(() => {
    if (!userLists.isLoading && localStorageKey === "")
      setLocalStorageKey(
        `userListRowPrefs_${userAuth.data?.data.user?.id || "guest"}`,
      );
  }, [userLists.isLoading]);

  if (userLists.isLoading || !userLists.data) return <LoadingSpinnerPage />;

  // const emptyUserLists = userLists.data?.data.filter(
  //   (list) => list.listItems.length === 0,
  // );
  // const userListsData = {
  //   data: userLists.data?.data.filter((list) => list.listItems.length !== 0),
  // };
  return (
    <>
      {localStorageKey && !userLists.isLoading && (
        <>
          <ListMediaRows
            localStorageKey={localStorageKey}
            lists={userLists.data?.data}
            map={userLists.map}
            getLink={(list) => `/lists/me/${list.slug}`}
          />
        </>
      )}
    </>
  );
}
