import SearchBar from "../components/search/SearchBar";
import { useSearchParams } from "react-router";
import useDebounce from "../hooks/useDebounce.js";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useDiscoverList, useSearch } from "../hooks/useDiscover.js";
import { errorToast } from "../helpers/toast.jsx";
import { sortByPopularity } from "../utils/filterLists.js";
import MultiPageListItems from "../components/lists/MultiPageListItems.jsx";
import { removeDuplicates } from "../../src/utils/mergeAndDedupe.js";
import useAuth from "../hooks/useAuth.js";
import LoadingSpinnerPage from "./LoadingSpinnerPage.jsx";
import SearchBarBlock from "../components/search/SearchBarBlock.jsx";
import SearchFilter from "../components/search/SearchFilter.jsx";

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams({
    type: "multi",
    query: "",
  });
  const [typeFilter, setTypeFilter] = useState("media");

  const userAuth = useAuth();
  const debouncedQuery = useDebounce(searchParams.get("query") || "", 300);
  const trendingSearches = useDiscoverList(
    typeFilter,
    "trending",
    "week",
    searchParams.get("query") === "",
  );
  const searchResults = useSearch(searchParams.get("type"), debouncedQuery);

  useEffect(() => {
    toast.dismiss();
    if (debouncedQuery && debouncedQuery.length < 4)
      errorToast(`Please enter at least 4 characters`);
  }, [debouncedQuery]);

  const trendingItems =
    trendingSearches.data?.pages.flatMap((page) => page.data?.listItems) ?? [];
  const searchItems =
    searchResults.data?.pages.flatMap((page) =>
      sortByPopularity(page.data.listItems),
    ) ?? [];

  if (
    userAuth.isLoading ||
    trendingSearches.isLoading ||
    searchResults.isLoading
  )
    return <LoadingSpinnerPage />;

  const changeFilter = (filter) => {
    switch (filter) {
      case "media":
        setTypeFilter("media");
        setSearchParams((prevParams) => {
          const newParams = new URLSearchParams(prevParams);
          newParams.set("type", "media");
          console.log(newParams);
          return newParams;
        });
        break;
      case "movie":
        setTypeFilter("movie");
        setSearchParams((prevParams) => {
          const newParams = new URLSearchParams(prevParams);
          newParams.set("type", "movie");
          console.log(newParams);
          return newParams;
        });
        break;
      case "show":
        setTypeFilter("show");
        setSearchParams((prevParams) => {
          const newParams = new URLSearchParams(prevParams);
          newParams.set("type", "show");
          console.log(newParams);
          return newParams;
        });
        break;
    }
  };
  // console.log(typeFilter, trendingItems);
  return (
    <div className="flex flex-col gap-10 w-full max-w-list-page mt-3">
      <SearchBarBlock>
        <SearchFilter
          typeFilter={typeFilter}
          changeFilter={(filter) => changeFilter(filter)}
        />
        <SearchBar
          searchParams={searchParams}
          setSearchParams={setSearchParams}
          isLoading={searchResults.isLoading}
        />
      </SearchBarBlock>

      {searchParams.get("query") === "" && !trendingSearches.isLoading && (
        <>
          <h2 className="text-3xl text-primary font-heading font-bold ml-10 -mb-5">
            {trendingSearches.data?.pages[0].data.title}
          </h2>
          <MultiPageListItems
            listData={{
              listItems: removeDuplicates(trendingItems),
              isLoading: trendingSearches.isLoading,
              fetchNextPage: trendingSearches.fetchNextPage,
              hasNextPage: trendingSearches.hasNextPage,
              isFetchingNextPage: trendingSearches.isFetchingNextPage,
            }}
          />
        </>
      )}

      {searchParams.get("query") !== "" && !searchResults.isLoading && (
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
  );
}
