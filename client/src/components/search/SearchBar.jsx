import { useEffect, useState } from "react";
import LoadingSpinner from "../LoadingSpinner";
import { BsSearch } from "react-icons/bs";
import { MdClose } from "react-icons/md";

export default function SearchBar({
  isLoading,
  searchParams,
  setSearchParams,
}) {
  const [query, setQuery] = useState(searchParams.get("query"));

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
    <div className="flex items-center relative self-center w-full max-w-xl px-4">
      <span className="absolute top-[50%] mt-[-4px] left-8">
        <BsSearch fill="text-content" size={26} />
      </span>
      <label htmlFor="query"></label>
      <input
        className="w-full bg-white py-3 px-15 rounded-full mt-5 text-secondary font-content text-xl border-black border-2  
        focus:outline-3 focus:-outline-offset-2 focus:outline-solid focus:outline-primary"
        type="text"
        name="query"
        id="query"
        value={query}
        placeholder="Search movies/shows"
        autoFocus
        onChange={(e) => setQuery(e.target.value)}
      />
      {isLoading && (
        <span className="absolute top-[50%] translate-y-[-50%] right-10 mt-2">
          <LoadingSpinner color="black" size={24} />
        </span>
      )}

      {!isLoading && query !== "" && (
        <button
          className="absolute top-[50%] translate-y-[-50%] right-10 mt-2 cursor-pointer"
          onClick={() => setQuery("")}
        >
          <MdClose color="red" size={32} />
        </button>
      )}
    </div>
  );
}
