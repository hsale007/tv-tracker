import SearchBar from "../../components/search/SearchBar.jsx";
import { useSearchParams } from "react-router";
import useDebounce from "../../hooks/useDebounce.js";
import { useEffect } from "react";
import { toast } from "react-hot-toast";
import { useDiscoverList, useSearch } from "../../hooks/useDiscover.js";
import { errorToast } from "../../helpers/toast.jsx";
import { sortByPopularity } from "../../utils/filterLists.js";
import MultiPageListItems from "../../components/lists/MultiPageListItems.jsx";
import { removeDuplicates } from "../../utils/mergeAndDedupe.js";
import SearchBarBlock from "../../components/search/SearchBarBlock.jsx";
import SearchFilter from "../../components/search/SearchFilter.jsx";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";
import PageTitle from "../../components/shared/PageTitle.jsx";
import TrendingSearches from "../../components/search/TrendingSearches.jsx";
import { onlineManager } from "@tanstack/react-query";

export default function SearchPage() {
  onlineManager.setOnline(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const type = searchParams.get("type");
  const query = searchParams.get("query");
  const debouncedQuery = useDebounce(query ?? "", 300);
  const searchResults = useSearch(type, debouncedQuery);

  useEffect(() => {
    toast.dismiss();
    if (debouncedQuery && debouncedQuery.length < 2)
      errorToast({ message: `Please enter at least 2 characters` });
  }, [debouncedQuery]);

  const searchItems =
    searchResults.data?.pages.flatMap((page) =>
      sortByPopularity(page.data.listItems),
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
            searchParams={{ type, query }}
            setSearchParams={setSearchParams}
            isLoading={searchResults.isLoading}
            debouncedQuery={debouncedQuery}
          />
        </SearchBarBlock>
        <div className="flex-1 flex flex-col items-center justify-center">
          {(query === "" || query === null) && (
            <TrendingSearches
              isEnabled={query === "" || query === null}
              mediaType={type}
            />
          )}

          {query !== "" && !searchResults.isLoading && (
            <MultiPageListItems
              listData={{
                listItems: removeDuplicates(searchItems),
                isLoading: searchResults.isLoading,
                fetchNextPage: searchResults.fetchNextPage,
                hasNextPage: searchResults.hasNextPage,
                isFetchingNextPage: searchResults.isFetchingNextPage,
              }}
            />
          )}

          {!searchResults.isLoading &&
            debouncedQuery.length >= 4 &&
            searchItems.length === 0 && (
              <div className="flex justify-center">
                <p className="text-content font-content text-xl">
                  No search results for query "{debouncedQuery}"
                </p>
              </div>
            )}
        </div>
      </div>
    </>
  );
}
