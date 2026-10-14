import LoadingSpinner from "../LoadingSpinner";
import { BiSearch } from "react-icons/bi";
import { MdClose } from "react-icons/md";

export default function SearchBar({
  isLoading,
  searchParams,
  setSearchParams,
  debouncedQuery,
}) {
  const { type: searchType, query: searchQuery } = searchParams;
  const placeHolderLabel =
    searchType === "media"
      ? "Search shows/movies"
      : searchType === "show"
        ? "Search shows"
        : searchType === "movie"
          ? "Search movies"
          : "Search...";

  const handleQueryChange = (newQuery) => {
    console.log(searchQuery);
    setSearchParams(
      (prevParams) => {
        const nextParams = new URLSearchParams(prevParams);
        nextParams.set("query", newQuery);
        return nextParams;
      },
      {
        replace:
          searchQuery !== "" &&
          searchQuery !== null &&
          searchQuery !== debouncedQuery,
      },
    );
  };

  return (
    <div className="group flex items-center relative w-full">
      <span className="absolute top-[50%] translate-y-[-50%] left-3">
        <BiSearch
          className="text-white group-focus-within:text-primary transition-colors duration-150"
          size={22}
        />
      </span>
      <label htmlFor="query"></label>
      <input
        className="rounded-2xl w-full bg-surface py-2 px-10 text-content font-content text-lg border-[#4a393d] border-t-2
        focus:outline-3 transition-colors duration-150 focus:-outline-offset-2 focus:outline-solid focus:outline-primary placeholder:text-placeholder/70"
        type="text"
        name="query"
        id="query"
        value={searchQuery || ""}
        placeholder={placeHolderLabel}
        autoFocus
        onChange={(e) => handleQueryChange(e.target.value)}
      />
      {isLoading && (
        <span className="absolute top-[50%] translate-y-[-50%] right-10">
          <LoadingSpinner className="text-content" size={24} />
        </span>
      )}

      {!isLoading && searchQuery !== "" && (
        <button
          className="absolute top-[50%] translate-y-[-50%] right-2 cursor-pointer"
          onClick={() => handleQueryChange("")}
        >
          <MdClose color="red" size={32} />
        </button>
      )}
    </div>
  );
}
