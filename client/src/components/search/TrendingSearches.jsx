import { useDiscoverList } from "../../hooks/useDiscover";
import ErrorPage from "../../pages/ErrorPage";
import LoadingSpinnerPage from "../../pages/LoadingSpinnerPage";
import OfflinePage from "../../pages/OfflinePage";
import { removeDuplicates } from "../../utils/mergeAndDedupe";
import MultiPageListItems from "../lists/MultiPageListItems";
import MultiPageListItemsContainer from "../lists/MultiPageListItemsContainer";
import ListRowHeader from "../shared/ListRowHeader";

export default function TrendingSearches({ mediaType }) {
  const trendingSearches = useDiscoverList(mediaType, "trending", "week");

  const pages = trendingSearches.data?.pages;

  const layoutFix = (children) => {
    return <div className="mb-30">{children}</div>;
  };

  if (trendingSearches.isPaused && !pages) return layoutFix(<OfflinePage />);
  if (trendingSearches.isPending && !trendingSearches.isFetched)
    return layoutFix(<LoadingSpinnerPage />);
  if ((trendingSearches.isError || trendingSearches.isFetched) && !pages)
    return layoutFix(
      <ErrorPage
        message={
          (trendingSearches.error.code && trendingSearches.error.message) ??
          "Unable to load trending searches"
        }
        onRetry={trendingSearches.refetch}
        isRetrying={trendingSearches.isFetching}
      />,
    );

  const title = pages[0].data.list.title;
  const trendingItems =
    trendingSearches.data?.pages.flatMap((page) => page.data?.list.listItems) ??
    [];
  return (
    <MultiPageListItemsContainer>
      <ListRowHeader title={title} />
      <MultiPageListItems
        listItems={removeDuplicates(trendingItems)}
        mediaType={pages[0].data.list.type}
        query={trendingSearches}
      />
    </MultiPageListItemsContainer>
  );
}
