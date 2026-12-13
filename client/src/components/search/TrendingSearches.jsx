import { useDiscoverList } from "../../hooks/useDiscover";
import ErrorPage from "../../pages/ErrorPage";
import LoadingSpinnerPage from "../../pages/LoadingSpinnerPage";
import OfflinePage from "../../pages/OfflinePage";
import { removeDuplicates } from "../../utils/mergeAndDedupe";
import MultiPageListItems from "../lists/MultiPageListItems";
import MultiPageListItemsContainer from "../lists/MultiPageListItemsContainer";

export default function TrendingSearches({ mediaType, isEnabled }) {
  const trendingSearches = useDiscoverList(
    mediaType,
    "trending",
    "week",
    isEnabled,
  );

  const pages = trendingSearches.data?.pages;

  const layoutFix = (children) => {
    return <div className="mb-20">{children}</div>;
  };

  if (trendingSearches.isPaused && !pages) return layoutFix(<OfflinePage />);
  if (trendingSearches.isPending && !trendingSearches.isFetched)
    return layoutFix(<LoadingSpinnerPage />);
  if ((trendingSearches.isError || trendingSearches.isFetched) && !pages)
    return layoutFix(
      <ErrorPage
        message="Unable to load trending searches"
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
      <h2 className="text-3xl text-primary font-heading font-bold ">{title}</h2>
      <MultiPageListItems
        listData={{
          listItems: removeDuplicates(trendingItems),
          fetchNextPage: trendingSearches.fetchNextPage,
          hasNextPage: trendingSearches.hasNextPage,
          isFetchingNextPage: trendingSearches.isFetchingNextPage,
          isFetchingNextPageError: trendingSearches.isFetchNextPageError,
          isPaused: trendingSearches.isPaused,
          isFetching: trendingSearches.isFetching,
          mediaType: pages[0].data.list.type,
        }}
      />
    </MultiPageListItemsContainer>
  );
}
