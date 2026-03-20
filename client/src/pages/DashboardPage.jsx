import { useState, useEffect } from "react";
import useAuth from "../hooks/useAuth";
import useUserLists from "../hooks/useUserLists";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import { FaChevronCircleRight } from "react-icons/fa";
import { Link } from "react-router";
import ListMediaRows from "../components/ListMediaRows";

export default function DashboardPage() {
  const userLists = useUserLists();
  const userAuth = useAuth();
  const [localStorageKey, setLocalStorageKey] = useState("");
  useEffect(() => {
    if (!userAuth.isLoading && localStorageKey === "")
      setLocalStorageKey(
        `userListRowPrefs_${userAuth.data?.data?.id || "guest"}`,
      );
  }, [userAuth.isLoading]);

  if (userLists.isLoading || !userLists.data) return <LoadingSpinnerPage />;

  const emptyUserLists = userLists.data?.data.filter(
    (list) => list.listItems.length === 0,
  );
  const userListsData = {
    data: userLists.data?.data.filter((list) => list.listItems.length !== 0),
  };
  return (
    <>
      {localStorageKey && userListsData.length !== 0 ? (
        <>
          <ListMediaRows
            localStorageKey={localStorageKey}
            lists={userListsData}
            map={userLists.map}
            getLink={(list) => `/lists/me/${list.slug}`}
          />
        </>
      ) : (
        <div className="flex flex-col max-w-full gap-2 group/row">
          <div className="flex gap-3 items-center hover:opacity-75">
            <h2 className="text-2xl text-primary font-heading font-bold ml-23"></h2>
            <FaChevronCircleRight color="white" size={20} />
          </div>
          <div className="bg-black/90 aspect-2/3"></div>
        </div>
      )}
    </>
  );
}
