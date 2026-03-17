import { useQuery } from "@tanstack/react-query";
import SearchBar from "../components/SearchBar";
import { useSearchParams } from "react-router";
import useDebounce from "../hooks/useDebounce.js";
import SingleListResults from "../components/SingleListResults.jsx";
import useGetUserLists from "../hooks/useGetUserLists.js";
import { useEffect } from "react";
import { toast } from "react-hot-toast";

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams({});
  // const [isSearched, setIsSearched] = useState(false);
  const debouncedQuery = useDebounce(searchParams.get("query") || "", 300);
  const { userLists } = useGetUserLists();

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
    if (debouncedQuery && debouncedQuery.length < 4)
      toast(`Please enter at least 4 characters`, {
        icon: "🚫",
        style: {
          borderRadius: "10px",
          background: "#333",
          color: "red",
        },
      });
  }, [debouncedQuery]);

  const { isLoading, error, data } = useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: async () => {
      const response = await fetch(
        `/api/search?type=${searchParams.get("type")}&query=${debouncedQuery}`,
      );
      return await response.json();
    },
    enabled: debouncedQuery.length > 3,
    staleTime: 1000 * 60 * 60 * 60,
  });

  const { data: trendingSearches } = useQuery({
    queryKey: ["trending", "searches"],
    queryFn: getTrendingSearches,
    enabled: searchParams.get("query") === "",
    staleTime: 1000 * 60 * 60 * 60,
  });

  async function getTrendingSearches() {
    try {
      const response = await fetch("/api/discovery/search/trending");
      return response.json();
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
  return (
    <div className="min-h-screen flex flex-col gap-8 max-w-[1600px] mx-auto">
      <SearchBar
        searchParams={searchParams}
        setSearchParams={setSearchParams}
        isLoading={isLoading}
      />
      {data && <SingleListResults userLists={userLists} list={data.data} />}
      {trendingSearches && (
        <>
          <h2 className="text-2xl text-white font-bold ml-14">
            {trendingSearches?.data.title}
          </h2>

          <SingleListResults
            list={trendingSearches?.data.listItems}
            userLists={userLists}
          />
        </>
      )}
    </div>
  );
}
