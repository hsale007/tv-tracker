import SearchBar from "../components/SearchBar";
import { useSearchParams } from "react-router";
import useDebounce from "../hooks/useDebounce.js";
import SingleListResults from "../components/SingleListResults.jsx";
import useUserLists from "../hooks/useUserLists.js";
import { useEffect, useState, useRef } from "react";
import { toast } from "react-hot-toast";
import { useDiscoverList, useSearch } from "../hooks/useDiscover.js";
import LoadingSpinnerPage from "../pages/LoadingSpinnerPage.jsx";
import { errorToast } from "../helpers/toast.js";
import mergeAndDedupe from "../utils/mergeAndDedupe";
import { sortByPopularity } from "../utils/filterLists.js";

export default function Search() {
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [listItems, setListItems] = useState([]);
  const loadingRef = useRef(false);
  const [searchParams, setSearchParams] = useSearchParams({});
  const [isSearched, setIsSearched] = useState("");
  const debouncedQuery = useDebounce(searchParams.get("query") || "", 300);
  const userLists = useUserLists();

  const trendingSearches = useDiscoverList(
    "search",
    "trending",
    page,
    searchParams.get("query") === "",
  );
  const searchResults = useSearch(
    searchParams.get("type"),
    debouncedQuery,
    page,
  );

  useEffect(() => {
    setSearchParams(
      (prevParams) => {
        if (!searchParams.get("type")) prevParams.set("type", "multi");
        if (!searchParams.get("query")) prevParams.set("query", "");
        return prevParams;
      },
      { replace: true },
    );
  }, []);

  useEffect(() => {
    if (searchResults.isLoading || !searchResults.data) return;
    setListItems((prevItems) =>
      mergeAndDedupe(
        prevItems,
        sortByPopularity(searchResults.data?.data?.listItems),
      ),
    );
    setHasMore(
      searchResults.data?.data?.hasMore
        ? searchResults.data?.data?.hasMore
        : false,
    );
    loadingRef.current = false;
  }, [searchResults.isLoading, searchResults.data]);

  useEffect(() => {
    if (debouncedQuery && debouncedQuery.length < 4) {
      toast.dismiss();
      errorToast(`Please enter at least 4 characters`);
    } else {
      setIsSearched(debouncedQuery);
    }
  }, [debouncedQuery]);

  useEffect(() => {
    if (isSearched !== debouncedQuery) {
      setListItems([]);
      setPage(1);
      setHasMore(true);
    }
  }, [debouncedQuery, isSearched]);

  function fetchNextPage() {
    if (!hasMore || searchResults.isLoading) return;
    setPage((prevPage) => {
      return prevPage + 1;
    });
  }

  return (
    <div className="min-h-screen flex flex-col gap-10 max-w-list-page mx-auto mt-3">
      <SearchBar
        searchParams={searchParams}
        setSearchParams={setSearchParams}
        isLoading={searchResults.isLoading}
      />
      {listItems.length !== 0 && (
        <SingleListResults
          userLists={userLists.data?.data}
          list={listItems}
          fetchNextPage={
            hasMore || searchResults.isLoading ? fetchNextPage : null
          }
          loadingRef={loadingRef}
        />
      )}

      {!searchResults.isLoading && searchResults.data?.data.length === 0 && (
        <div className="flex justify-center">
          <p className="text-content font-content text-xl">
            No search results for query "{debouncedQuery}"
          </p>
        </div>
      )}

      {trendingSearches.isLoading && searchParams.get("query") === "" && (
        <LoadingSpinnerPage />
      )}
      {trendingSearches.data?.data && searchParams.get("query") === "" && (
        <>
          <h2 className="text-3xl text-primary font-heading font-bold ml-14 -mb-5">
            {trendingSearches.data?.data?.title}
          </h2>

          <SingleListResults
            list={trendingSearches.data?.data?.listItems}
            userLists={userLists.data?.data}
          />
        </>
      )}
    </div>
  );
}
