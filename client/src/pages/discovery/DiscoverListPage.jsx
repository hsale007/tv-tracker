import { useParams } from "react-router";
import { useDiscoverList } from "../../hooks/useDiscover.js";
import LoadingSpinnerPage from "../LoadingSpinnerPage";
import MultiPageListItems from "../../components/lists/MultiPageListItems";
import { removeDuplicates } from "../../utils/mergeAndDedupe.js";
import OfflinePage from "../OfflinePage.jsx";
import ErrorPage from "../ErrorPage.jsx";
import EmptyState from "../EmptyState.jsx";
import MultiPageListItemsContainer from "../../components/lists/MultiPageListItemsContainer.jsx";

export default function DiscoverListPage() {
  const { type, listName } = useParams();
  const discoverList = useDiscoverList(type, listName);

  const pages = discoverList.data?.pages;

  if (discoverList.isPaused && !pages) return <OfflinePage />;
  if (discoverList.isPending && !discoverList.isFetched)
    return <LoadingSpinnerPage />;
  if (
    discoverList.isError &&
    (discoverList.error?.status === 404 || discoverList.error?.status === 400)
  )
    return <ErrorPage />;

  if ((discoverList.isError || discoverList.isFetched) && !pages)
    return (
      <ErrorPage
        message={
          (discoverList.error.code && discoverList.error.message) ??
          "Unable to load discover list"
        }
        onRetry={discoverList.refetch}
        isRetrying={discoverList.isFetching}
      />
    );

  const isPageEmpty = (pages[0].data.list.listItems?.length ?? 0) === 0;
  const title = pages[0].data.list.title;

  return (
    <MultiPageListItemsContainer title={title}>
      {isPageEmpty ? (
        <EmptyState />
      ) : (
        <>
          <h2 className="text-2xl sm:text-3xl font-heading text-primary font-bold">
            {title}
          </h2>
          <MultiPageListItems
            listItems={
              removeDuplicates(
                pages.flatMap((page) => page.data.list.listItems),
              ) ?? []
            }
            mediaType={pages[0].data.list.type}
            query={discoverList}
          />
        </>
      )}
    </MultiPageListItemsContainer>
  );
}
