import SearchBar from "../components/search/SearchBar";
import { useSearchParams } from "react-router";
import useDebounce from "../hooks/useDebounce.js";
import { useEffect, useState, useRef } from "react";
import { toast } from "react-hot-toast";
import { useDiscoverList, useSearch } from "../hooks/useDiscover.js";
import { errorToast } from "../helpers/toast.jsx";
import { sortByPopularity } from "../utils/filterLists.js";
import MultiPageListItems from "../components/lists/MultiPageListItems.jsx";
import { removeDuplicates } from "../../src/utils/mergeAndDedupe.js";

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams({
    type: "multi",
    query: "",
  });

  const [isSearched, setIsSearched] = useState("");
  const debouncedQuery = useDebounce(searchParams.get("query") || "", 300);
  const resetResults = useRef(false);

  const trendingSearches = useDiscoverList(
    "search",
    "trending",
    searchParams.get("query") === "",
  );

  const searchResults = useSearch(searchParams.get("type"), debouncedQuery);

  console.log(searchParams.get("query"), debouncedQuery);

  useEffect(() => {
    toast.dismiss();
    if (debouncedQuery && debouncedQuery?.length < 4) {
      errorToast(`Please enter at least 4 characters`);
    } else {
      setIsSearched(debouncedQuery);
    }
  }, [debouncedQuery]);
  const listItems =
    searchResults.data?.pages.flatMap((page) => page.data.listItems) ?? [];
  useEffect(() => {
    if (isSearched && isSearched !== debouncedQuery)
      resetResults.current = true;
  }, [debouncedQuery, isSearched]);
  return (
    <div className="flex flex-col gap-10 max-w-list-page mx-auto mt-3">
      <SearchBar
        searchParams={searchParams}
        setSearchParams={setSearchParams}
        isLoading={searchResults.isLoading}
      />
      {searchParams.get("query") !== "" &&
        !searchResults.isLoading &&
        listItems.length > 0 && (
          <MultiPageListItems
            listData={{
              listItems: listItems,
              isLoading: searchResults.isLoading,
              fetchNextPage: searchResults.fetchNextPage,
              hasNextPage: searchResults.hasNextPage,
              isFetchingNextPage: searchResults.isFetchingNextPage,
            }}
            resetResults={resetResults}
          />
        )}

      {/* {!searchResults.isLoading && (
        <div className="flex justify-center">
          <p className="text-content font-content text-xl">
            No search results for query "{debouncedQuery}"
          </p>
        </div>
      )} */}

      {searchParams.get("query") === "" &&
        !isSearched &&
        !trendingSearches.isLoading && (
          <>
            <h2 className="text-3xl text-primary font-heading font-bold ml-10 -mb-5">
              {trendingSearches.data?.pages[0].data.title}
            </h2>
            <MultiPageListItems
              listData={{
                listItems:
                  removeDuplicates(
                    trendingSearches.data?.pages.flatMap(
                      (page) => page.data?.listItems,
                    ),
                  ) ?? [],
                isLoading: trendingSearches.isLoading,
                fetchNextPage: trendingSearches.fetchNextPage,
                hasNextPage: trendingSearches.hasNextPage,
                isFetchingNextPage: trendingSearches.isFetchingNextPage,
              }}
              resetResults={resetResults}
            />
          </>
        )}
    </div>
  );
}
