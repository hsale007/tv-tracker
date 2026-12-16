import { useEffect, useState } from "react";
import LoadingSpinner from "../LoadingSpinner";
import { BiSearch } from "react-icons/bi";
import { MdClose } from "react-icons/md";
import useDebounce from "../../hooks/useDebounce";
import { errorToast } from "../../helpers/toast";
import { useRef } from "react";

export default function SearchBar({
  isPending,
  searchParams,
  setSearchParams,
  queryMinLength,
}) {
  const urlQuery = searchParams.get("query") ?? "";
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const timeoutRef = useRef(null);
  const debouncedQuery = useDebounce(searchQuery.trim(), 300);

  // useEffect(() => {
  //   if (debouncedQuery && debouncedQuery.length < queryMinLength)
  //     return errorToast({
  //       message: `Please enter at least ${queryMinLength} characters`,
  //     });
  //   const handleQueryChange = (newQuery) => {
  //     setSearchParams((prevParams) => {
  //       const nextParams = new URLSearchParams(prevParams);
  //       nextParams.set("query", newQuery);
  //       return nextParams;
  //     });
  //   };
  //   handleQueryChange(debouncedQuery);
  // }, [debouncedQuery, queryMinLength, searchQuery, setSearchParams]);

  const searchType = searchParams.get("type");
  const placeHolderLabel =
    searchType === "media"
      ? "Search shows/movies"
      : searchType === "show"
        ? "Search shows"
        : searchType === "movie"
          ? "Search movies"
          : "Search...";

  function handleQueryChange(newValue) {
    setSearchQuery(newValue);
    clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      console.log("in here");
      if (newValue && newValue.length < queryMinLength)
        return errorToast({
          message: `Please enter at least ${queryMinLength} characters`,
        });
      setSearchParams((prevParams) => {
        const nextParams = new URLSearchParams(prevParams);
        nextParams.set("query", newValue);
        return nextParams;
      });
    }, 300);
  }

  return (
    <div className="group flex items-center relative w-full">
      <span className="absolute top-[50%] translate-y-[-50%] left-3">
        <BiSearch className="text-muted group-focus-within:text-primary transition-colors duration-150 size-5 md:size-7" />
      </span>
      <label htmlFor="query"></label>
      <input
        className="rounded-2xl w-full bg-surface py-2 px-10 text-content border-2 border-border text-[14px] md:text-base
        focus:outline-3 transition-colors duration-150 focus:-outline-offset-2 focus:outline-solid focus:outline-primary placeholder:text-placeholder/70"
        type="text"
        name="query"
        id="query"
        value={searchQuery}
        placeholder={placeHolderLabel}
        autoFocus
        onChange={(e) => handleQueryChange(e.target.value)}
      />
      {isPending && (
        <span className="absolute top-[50%] translate-y-[-50%] right-4">
          <LoadingSpinner color="text-content" size={`size-5 md:size-6`} />
        </span>
      )}

      {!isPending && Boolean(searchQuery) && (
        <button
          className="absolute top-[50%] translate-y-[-50%] right-4 cursor-pointer"
          onClick={() => setSearchQuery("")}
        >
          <MdClose className="size-6 md:size-8 text-btn-danger" />
        </button>
      )}
    </div>
  );
}
