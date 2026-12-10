import { useDiscoverLists } from "../hooks/useDiscover";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import useUserAuth from "../hooks/useUserAuth";
import ListsSection from "../components/lists/ListRows/ListsSection";
import ErrorPage from "./ErrorPage";
import { errorToast } from "../helpers/toast";

export default function DiscoverPage() {
  const discoverLists = useDiscoverLists();
  const userAuth = useUserAuth();
  const localStorageKey = userAuth.isPending
    ? ""
    : `discoverRowPrefs_${userAuth.data?.data?.user.id ?? "guest"}`;

  if (discoverLists.isPending) return <LoadingSpinnerPage />;

  if (discoverLists.isError)
    return (
      <ErrorPage
        message="Unable to load discover lists"
        onRetry={discoverLists.refetch}
      />
    );

  return (
    <>
      <ListsSection
        localStorageKey={localStorageKey}
        lists={discoverLists.data.data.lists}
        getLink={(list) => `/discover/${list.slug}`}
      />
    </>
  );
}
