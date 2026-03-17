import { useQuery, useQueryClient } from "@tanstack/react-query";
import SearchBar from "../components/SearchBar";
import { useSearchParams } from "react-router";
import useDebounce from "../hooks/useDebounce.js";
import SingleListResults from "../components/SingleListResults.jsx";
import useGetUserLists from "../hooks/useGetUserLists.js";
import { useEffect } from "react";

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams({});
  const debouncedQuery = useDebounce(searchParams.get("query"));
  const { userLists } = useGetUserLists();

  useEffect(() => {
    if (!searchParams.get("query")) {
      setSearchParams(
        (prev) => {
          prev.set("query", "");
          return prev;
        },
        { replace: true },
      );
    }

    if (debouncedQuery) {
      console.log("in here: ", debouncedQuery);
      setSearchParams(
        (prev) => {
          prev.set("query", debouncedQuery);
          return prev;
        },
        { replace: true },
      );
    }
  }, [debouncedQuery]);

  const { isLoading, error, data } = useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: async () => {
      // TODO: CHANGE BACK TO SEARCH QUERY
      const response = await fetch(
        `/api/search?type=${searchParams.get("type")}&query=${debouncedQuery}`,
      );
      return await response.json();
    },
    enabled: debouncedQuery !== null && debouncedQuery.length > 3,
    staleTime: 1000 * 60 * 60 * 60,
  });

  return (
    <div className="min-h-screen flex flex-col gap-8 max-w-[1600px] mx-auto">
      <SearchBar
        searchParams={searchParams}
        setSearchParams={setSearchParams}
        isLoading={isLoading}
      />
      {data && <SingleListResults userLists={userLists} list={data.data} />}
    </div>
  );
}
