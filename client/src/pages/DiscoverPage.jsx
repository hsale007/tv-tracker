import { useEffect, useState } from "react";
import { useDiscoverLists } from "../hooks/useDiscover";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import useAuth from "../hooks/useAuth";
import ListsSection from "../components/lists/ListRows/ListsSection";
import useUserLists from "../hooks/useUserLists";

export default function DiscoverPage() {
  const discoverLists = useDiscoverLists();
  const userAuth = useAuth();
  const userLists = useUserLists();
  const [localStorageKey, setLocalStorageKey] = useState("");
  useEffect(() => {
    if (!userAuth.isLoading && localStorageKey === "")
      setLocalStorageKey(
        `discoverRowPrefs_${userAuth.data?.data.user?.id || "guest"}`,
      );
  }, [userAuth.isLoading]);

  // console.log({
  //   data: discoverLists.data,
  //   isLoading: discoverLists.isLoading,
  //   error: discoverLists.error,
  // });

  if (
    userAuth.isLoading ||
    userLists.isLoading ||
    discoverLists.isLoading ||
    !localStorageKey
  )
    return <LoadingSpinnerPage />;

  return (
    <>
      <ListsSection
        localStorageKey={localStorageKey}
        lists={discoverLists.data?.data}
        map={discoverLists.map}
        getLink={(list) => `/discover/${list.slug}`}
        userLists={userLists.data?.data}
      />
    </>
  );
}
