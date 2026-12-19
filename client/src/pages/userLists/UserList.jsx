import { useUserList } from "../../hooks/userLists/useUserLists";
import { useParams } from "react-router";
import LoadingSpinnerPage from "../LoadingSpinnerPage";
import MultiPageListItems from "../../components/lists/MultiPageListItems";
import { userListSchema } from "../../schemas/userListSchema";
import ErrorPage from "../ErrorPage";
import OfflinePage from "../OfflinePage";
import MultiPageListItemsContainer from "../../components/lists/MultiPageListItemsContainer";

export default function UserList() {
  const results = userListSchema.safeParse(useParams());
  const { listName } = results?.data || {};
  const userList = useUserList(listName);
  if (!results.success) return <ErrorPage />;

  const pages = userList.data?.pages;

  if (userList.isPaused && !pages) return <OfflinePage />;
  if (userList.isPending && !pages) return <LoadingSpinnerPage />;
  if ((userList.isError || userList.isFetched) && !pages?.length) {
    if (userList.error?.status === 404) return <ErrorPage />;
    else
      return (
        <ErrorPage
          message={
            (userList.error.code && userList.error.message) ??
            "Unable to load list"
          }
          onRetry={userList.refetch}
          isRetrying={userList.isFetching}
        />
      );
  }
  const title = pages[0].data.list.title;
  return (
    <MultiPageListItemsContainer title={title}>
      <>
        <h2 className="text-2xl sm:text-3xl font-heading text-primary font-bold">
          {title}
        </h2>
        <MultiPageListItems
          listItems={pages.flatMap((page) => page.data.list.listItems) ?? []}
          query={userList}
          mediaType={"media"}
        />
      </>
    </MultiPageListItemsContainer>
  );
}
