import useUserAuth from "../../hooks/useUserAuth";
import { useUserLists } from "../../hooks/userLists/useUserLists";
import LoadingSpinnerPage from "../LoadingSpinnerPage";
import MediaListsLayout from "../../components/lists/ListRows/MediaListsLayout";
import HistoryListRow from "../../components/history/HistoryListRow";
import {
  useGetRecentlyWatched,
  useGetUpNextEpisodes,
} from "../../hooks/history/useGetHistory";
import PageTitle from "../../components/shared/PageTitle";

export default function UserListsPage() {
  const userLists = useUserLists();
  const recentlyWatched = useGetRecentlyWatched();
  const nextUp = useGetUpNextEpisodes();
  const userAuth = useUserAuth();

  if (userLists.isPending && recentlyWatched.isPending && nextUp.isPending)
    return <LoadingSpinnerPage />;

  const user = userAuth.data?.data?.user;
  const localStorageKey = user ? `userListRowPrefs_${user.id}` : undefined;

  return (
    <>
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
        <MediaListsLayout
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
    </>
  );
}
