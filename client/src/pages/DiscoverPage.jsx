import { useDiscoverLists } from "../hooks/useDiscover";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import useUserAuth from "../hooks/useUserAuth";
import ListsSection from "../components/lists/ListRows/ListsSection";

export default function DiscoverPage() {
  const discoverLists = useDiscoverLists();
  const userAuth = useUserAuth();
  const localStorageKey = userAuth.isLoading
    ? ""
    : `discoverRowPrefs_${userAuth.data?.data?.user?.id || "guest"}`;
  console.log({ localStorageKey });
  if (userAuth.isLoading || discoverLists.isLoading || !localStorageKey)
    return <LoadingSpinnerPage />;
  console.log({ discoverLists });
  return (
    <>
      <ListsSection
        localStorageKey={localStorageKey}
        lists={discoverLists.data.data}
        getLink={(list) => `/discover/${list.slug}`}
      />
    </>
  );
}
