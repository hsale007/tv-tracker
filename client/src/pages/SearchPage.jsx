import { useQuery, useQueryClient } from "@tanstack/react-query";
import SearchBar from "../components/SearchBar";
import { useSearchParams } from "react-router";
import useDebounce from "../hooks/useDebounce.js";
import SingleListResults from "../components/SingleListResults.jsx";

export default function Search() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams({ query: "" });
  const debouncedQuery = useDebounce(searchParams.get("query"));
  const { isLoading, error, data } = useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: async () => {
      // TODO: CHANGE BACK TO SEARCH QUERY
      const response = await fetch(
        `/api/search?type=${searchParams.get("type")}&query=${debouncedQuery}`,
      );
      console.log(debouncedQuery);
      console.log(queryClient.getQueryCache().getAll());
      return await response.json();
    },
    enabled: debouncedQuery !== null && debouncedQuery.length > 3,
    staleTime: 1000 * 60 * 60 * 60,
  });

  console.log(queryClient.getQueryCache().getAll());
  data && console.log(`Search results for ${debouncedQuery} `, data.data);

  return (
    <div className="min-h-screen flex flex-col items-center max-w-[1600px] mx-auto">
      <SearchBar
        searchParams={searchParams}
        setSearchParams={setSearchParams}
        isLoading={isLoading}
      />
      {data && <SingleListResults list={data.data} />}
    </div>
  );
}
