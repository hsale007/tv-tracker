import useUserAuth from "../../hooks/useUserAuth";
import { useUserLists } from "../../hooks/userLists/useUserLists";
import LoadingSpinnerPage from "../LoadingSpinnerPage";
import MediaListsContainer from "../../components/lists/ListRows/MediaListsContainer";
import HistoryListRow from "../../components/history/HistoryListRow";
import {
  useGetRecentlyWatched,
  useGetUpNextEpisodes,
} from "../../hooks/history/useGetHistory";
import PageTitle from "../../components/shared/PageTitle";
import OfflinePage from "../OfflinePage";
import ErrorPage from "../ErrorPage";
import { onlineManager } from "@tanstack/react-query";

export default function UserListsPage() {
  onlineManager.setOnline(true);
  const userLists = useUserLists();
  const recentlyWatched = useGetRecentlyWatched();
  const nextUp = useGetUpNextEpisodes();
  const userAuth = useUserAuth();
  const areAllQueriesPending =
    userLists.isPending && recentlyWatched.isPending && nextUp.isPending;
  const isQueryData = userLists.data && recentlyWatched.data && nextUp.data;
  const areAllQueriesPaused =
    userLists.isPaused && recentlyWatched.isPaused && nextUp.isPaused;
  const areAllQueriesFetching =
    userLists.isFetching && recentlyWatched.isFetching && nextUp.isFetching;
  const areAllQueriesError =
    userLists.isError && recentlyWatched.isError && nextUp.isError;

  if (areAllQueriesPaused && !isQueryData) return <OfflinePage />;
  if (areAllQueriesPending && !isQueryData) return <LoadingSpinnerPage />;
  if (areAllQueriesError && !isQueryData)
    return (
      <ErrorPage
        message="Unable to load your lists"
        onRetry={() => {
          nextUp.refetch();
          recentlyWatched.refetch();
          userLists.refetch();
        }}
        isRetrying={areAllQueriesFetching}
      />
    );

  const user = userAuth.data?.data?.user;
  const localStorageKey = user ? `userListRowPrefs_${user.id}` : undefined;

  return (
    <div className="flex flex-col">
      <PageTitle title={"My Lists"} />
      {!nextUp.isError && !nextUp.isPending && (
        <HistoryListRow
          historyItems={nextUp.data?.pages[0]?.data.nextUpItems ?? []}
          historyKey={"nextUp"}
          historyTitle={"Next Up"}
          localStorageKey={localStorageKey}
        />
      )}
      {!userLists.isError && !userLists.isPending && (
        <MediaListsContainer
          localStorageKey={localStorageKey}
          lists={userLists.data?.data?.userLists ?? []}
          getLink={(list) => `/lists/me/${list.slug}`}
        />
      )}
      {!recentlyWatched.isError && !recentlyWatched.isPending && (
        <HistoryListRow
          historyItems={
            recentlyWatched.data?.pages[0].data.recentlyWatchedItems ?? []
          }
          historyKey={"recentlyWatched"}
          historyTitle={"Recently Watched"}
          localStorageKey={localStorageKey}
        />
      )}
    </div>
  );
}
