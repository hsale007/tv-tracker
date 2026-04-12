import { useEffect, useState } from "react";
import { useDiscoverLists } from "../hooks/useDiscover";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import useAuth from "../hooks/useAuth";
import ListMediaRows from "../components/lists/ListRows/ListMediaRows";

export default function DiscoverPage() {
  const discoverLists = useDiscoverLists();
  const userAuth = useAuth();
  const [localStorageKey, setLocalStorageKey] = useState("");
  useEffect(() => {
    if (!userAuth.isLoading && localStorageKey === "")
      setLocalStorageKey(
        `discoverRowPrefs_${userAuth.data?.data.user?.id || "guest"}`,
      );
  }, [userAuth.isLoading]);

  if (userAuth.isLoading || discoverLists.isLoading || !localStorageKey)
    return <LoadingSpinnerPage />;
  return (
    <>
      {!userAuth.isLoading &&
        !discoverLists.isLoading &&
        discoverLists.data &&
        localStorageKey && (
          <ListMediaRows
            localStorageKey={localStorageKey}
            lists={discoverLists.data?.data}
            map={discoverLists.map}
            getLink={(list) => `/discover/${list.slug}`}
          />
        )}
    </>
  );
}
