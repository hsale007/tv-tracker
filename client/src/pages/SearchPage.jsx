import { useQuery, useQueryClient } from "@tanstack/react-query";
import SearchBar from "../components/SearchBar";
import { useSearchParams } from "react-router";
import useDebounce from "../hooks/useDebounce.js";

export default function Search() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams({ query: "" });
  const debouncedQuery = useDebounce(searchParams.get("query"));
  const { isLoading, error, data } = useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: async () => {
      const response = await fetch(
        `/api/search?type=${searchParams.get("type")}&query=${debouncedQuery}`,
      );
      console.log(debouncedQuery);
      console.log(queryClient.getQueryCache().getAll());
      return await response.json();
    },
    enabled: debouncedQuery.length > 3,
  });

  data && console.log(`Search results for ${debouncedQuery} `, data);

  return (
    <div className="min-h-screen flex justify-center">
      <SearchBar
        searchParams={searchParams}
        setSearchParams={setSearchParams}
      />
      {/* {isLoading && (
        <div>
          {" "}
          <p>Loading...</p>{" "}
        </div>
      )} */}
    </div>
  );
}
