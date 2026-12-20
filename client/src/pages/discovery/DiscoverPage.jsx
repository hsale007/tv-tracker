import { useDiscoverLists } from "../../hooks/useDiscover.js";
import LoadingSpinnerPage from "../LoadingSpinnerPage";
import useUserAuth from "../../hooks/useUserAuth";
import MediaListsContainer from "../../components/lists/ListRows/MediaListsContainer";
import ErrorPage from "../ErrorPage";
import OfflinePage from "../OfflinePage";
import PageTitle from "../../components/shared/PageTitle";

export default function DiscoverPage() {
  const discoverLists = useDiscoverLists();
  const userAuth = useUserAuth();
  const localStorageKey =
    userAuth.isPending || userAuth.isLoadingError
      ? ""
      : `discoverRowPrefs_${userAuth.data?.data?.user?.id ?? "guest"}`;

  const lists = discoverLists.data?.data?.lists;
  if (discoverLists.isPaused && !lists) return <OfflinePage />;

  if (discoverLists.isPending && !discoverLists.isFetched)
    return <LoadingSpinnerPage />;

  if ((discoverLists.isError || discoverLists.isFetched) && !lists)
    return (
      <ErrorPage
        message={
          (discoverLists.error.code && discoverLists.error.message) ??
          "Unable to load discover lists"
        }
        onRetry={discoverLists.refetch}
        isRetrying={discoverLists.isFetching}
      />
    );

  return (
    <>
      <PageTitle title={"Discovery"} />
      <MediaListsContainer
        localStorageKey={localStorageKey}
        lists={lists}
        getLink={(list) => `/discover/${list.slug}`}
        scrollMode={"none"}
      />
    </>
  );
}
