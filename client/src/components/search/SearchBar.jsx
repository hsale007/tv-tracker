import { useEffect, useState } from "react";
import LoadingSpinner from "../LoadingSpinner";
import { BiSearch } from "react-icons/bi";
import { MdClose } from "react-icons/md";
import useDebounce from "../../hooks/useDebounce";
import { errorToast } from "../../helpers/toast";

export default function SearchBar({
  isPending,
  searchParams,
  setSearchParams,
  queryMinLength,
}) {
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("query") ?? "",
  );
  const debouncedQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    if (debouncedQuery && debouncedQuery.length < queryMinLength)
      return errorToast({
        message: `Please enter at least ${queryMinLength} characters`,
      });
    const handleQueryChange = (newQuery) => {
      setSearchParams(
        (prevParams) => {
          const nextParams = new URLSearchParams(prevParams);
          nextParams.set("query", newQuery);
          return nextParams;
        },
        {
          replace: Boolean(searchQuery) && searchQuery !== debouncedQuery,
        },
      );
    };
    handleQueryChange(debouncedQuery);
  }, [debouncedQuery]);

  const searchType = searchParams.get("type");
  const placeHolderLabel =
    searchType === "media"
      ? "Search shows/movies"
      : searchType === "show"
        ? "Search shows"
        : searchType === "movie"
          ? "Search movies"
          : "Search...";

  return (
    <div className="group flex items-center relative w-full">
      <span className="absolute top-[50%] translate-y-[-50%] left-3">
        <BiSearch
          className="text-muted group-focus-within:text-primary transition-colors duration-150"
          size={22}
        />
      </span>
      <label htmlFor="query"></label>
      <input
        className="rounded-2xl w-full bg-surface py-2 px-10 text-content text-lg border-2 border-border
        focus:outline-3 transition-colors duration-150 focus:-outline-offset-2 focus:outline-solid focus:outline-primary placeholder:text-placeholder/70"
        type="text"
        name="query"
        id="query"
        value={searchQuery}
        placeholder={placeHolderLabel}
        autoFocus
        onChange={(e) => setSearchQuery(e.target.value)}
      />
      {isPending && (
        <span className="absolute top-[50%] translate-y-[-50%] right-2">
          <LoadingSpinner color="text-content" size={24} />
        </span>
      )}

      {!isPending && Boolean(searchQuery) && (
        <button
          className="absolute top-[50%] translate-y-[-50%] right-2 cursor-pointer"
          onClick={() => setSearchQuery("")}
        >
          <MdClose color="red" size={32} />
        </button>
      )}
    </div>
  );
}
