import SearchBar from "../../components/search/SearchBar.jsx";
import { useSearchParams } from "react-router";
import { useSearch } from "../../hooks/useDiscover.js";
import { sortByPopularity } from "../../utils/filterLists.js";
import MultiPageListItems from "../../components/lists/MultiPageListItems.jsx";
import { removeDuplicates } from "../../utils/mergeAndDedupe.js";
import SearchBarBlock from "../../components/search/SearchBarBlock.jsx";
import SearchFilter from "../../components/search/SearchFilter.jsx";
import PageTitle from "../../components/shared/PageTitle.jsx";
import TrendingSearches from "../../components/search/TrendingSearches.jsx";
import MultiPageListItemsContainer from "../../components/lists/MultiPageListItemsContainer.jsx";
import OfflinePage from "../OfflinePage.jsx";
import LoadingSpinnerPage from "../LoadingSpinnerPage.jsx";
import ErrorPage from "../ErrorPage.jsx";
import { onlineManager } from "@tanstack/react-query";

export default function SearchPage() {
  onlineManager.setOnline(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const QUERY_MIN_LENGTH = 2;

  const type = searchParams.get("type");
  const searchQuery = searchParams.get("query") ?? "";
  const searchResults = useSearch(
    type,
    searchQuery,
    searchQuery.length >= QUERY_MIN_LENGTH,
  );

  const searchItems =
    searchResults.data?.pages.flatMap((page) =>
      sortByPopularity(page.data.results.listItems),
    ) ?? [];

  const changeFilter = (filter) => {
    switch (filter) {
      case "media":
        setSearchParams((prevParams) => {
          const newParams = new URLSearchParams(prevParams);
          newParams.set("type", "media");
          return newParams;
        });
        break;
      case "movie":
        setSearchParams((prevParams) => {
          const newParams = new URLSearchParams(prevParams);
          newParams.set("type", "movie");
          return newParams;
        });
        break;
      case "show":
        setSearchParams((prevParams) => {
          const newParams = new URLSearchParams(prevParams);
          newParams.set("type", "show");
          return newParams;
        });
        break;
    }
  };

  console.log(searchResults.data);

  return (
    <>
      <PageTitle title={"Search"} />
      <div className="flex flex-col gap-10 w-full max-w-list-page mt-3 justify-center flex-1">
        <SearchBarBlock>
          <SearchFilter
            typeFilter={type}
            changeFilter={(filter) => changeFilter(filter)}
          />
          <SearchBar
            searchParams={searchParams}
            setSearchParams={setSearchParams}
            isPending={
              searchResults.isPending && searchQuery.length > QUERY_MIN_LENGTH
            }
            queryMinLength={QUERY_MIN_LENGTH}
          />
        </SearchBarBlock>
        <div className="flex-1 flex flex-col items-center justify-center">
          {!Boolean(searchQuery) && (
            <TrendingSearches
              isEnabled={!Boolean(searchQuery)}
              mediaType={type}
            />
          )}

          {searchQuery.length >= QUERY_MIN_LENGTH && !searchResults.data && (
            <div className="mb-30">
              {searchResults.isPaused ? (
                <OfflinePage />
              ) : searchResults.isPending && !searchResults.isFetched ? (
                <LoadingSpinnerPage />
              ) : searchResults.isError || searchResults.isFetched ? (
                <ErrorPage
                  message="Unable to load search results"
                  onRetry={searchResults.refetch}
                  isRetrying={searchResults.isFetching}
                />
              ) : null}
            </div>
          )}

          {searchResults.data && (
            <MultiPageListItemsContainer>
              <MultiPageListItems
                listItems={removeDuplicates(searchItems)}
                query={searchResults}
                mediaType={type}
              />
            </MultiPageListItemsContainer>
          )}

          {!searchResults.isPending &&
            searchResults.data &&
            searchQuery.length >= QUERY_MIN_LENGTH &&
            searchItems.length === 0 && (
              <div className="mb-auto">
                <p className="text-content font-content text-xl">
                  No search results for query "{searchQuery}"
                </p>
              </div>
            )}
        </div>
      </div>
    </>
  );
}
