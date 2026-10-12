import { useEffect, useState } from "react";
import LoadingSpinner from "../LoadingSpinner";
import { BsSearch } from "react-icons/bs";
import { FaSearch } from "react-icons/fa";
import { TbSearch } from "react-icons/tb";
import { GrSearch } from "react-icons/gr";
import { BiSearch } from "react-icons/bi";

import { MdClose } from "react-icons/md";

export default function SearchBar({
  isLoading,
  searchParams,
  setSearchParams,
}) {
  const [query, setQuery] = useState(searchParams.get("query"));

  const placeHolderLabel =
    searchParams.get("type") === "media"
      ? "Search shows/movies"
      : searchParams.get("type") === "show"
        ? "Search shows"
        : searchParams.get("type") === "movie"
          ? "Search movies"
          : "Search...";

  useEffect(() => {
    setSearchParams(
      (prevParams) => {
        const nextParams = new URLSearchParams(prevParams);
        nextParams.set("query", query);
        return nextParams;
      },
      { replace: true },
    );
  }, [query, setSearchParams]);

  return (
    <div className="flex items-center relative">
      <span className="absolute top-[50%] translate-y-[-50%] left-3">
        <BiSearch fill="white" className="text-white" size={22} />
      </span>
      <label htmlFor="query"></label>
      <input
        className="rounded-2xl w-full bg-surface py-2 px-10 text-content font-content text-lg border-[#4a393d] border-2  
        focus:outline-3 focus:-outline-offset-2 focus:outline-solid focus:outline-primary placeholder:text-placeholder/70"
        type="text"
        name="query"
        id="query"
        value={query}
        placeholder={placeHolderLabel}
        autoFocus
        onChange={(e) => setQuery(e.target.value)}
      />
      {isLoading && (
        <span className="absolute top-[50%] translate-y-[-50%] right-10">
          <LoadingSpinner color="black" size={24} />
        </span>
      )}

      {!isLoading && query !== "" && (
        <button
          className="absolute top-[50%] translate-y-[-50%] right-10 cursor-pointer"
          onClick={() => setQuery("")}
        >
          <MdClose color="red" size={32} />
        </button>
      )}
    </div>
  );
}
