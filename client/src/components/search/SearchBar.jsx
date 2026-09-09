import { useEffect, useState } from "react";
import LoadingSpinner from "../LoadingSpinner";
import { BsSearch } from "react-icons/bs";
import { MdClose } from "react-icons/md";

export default function SearchBar({
  isLoading,
  searchParams,
  setSearchParams,
}) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (searchParams.get("query")) setQuery(searchParams.get("query"));
  }, []);

  useEffect(() => {
    setSearchParams(
      (prevParams) => {
        prevParams.set("query", query);
        return prevParams;
      },
      { replace: true },
    );
  }, [query]);

  return (
    <div className="flex relative self-center ">
      <span className="absolute top-[50%] translate-y-[-50%] mt-[-5px] left-2.5">
        <BsSearch
          fill="text-content"
          size={28}
          className="absolute top-[50%]"
        />
      </span>
      <label htmlFor="query"></label>
      <input
        className="w-[500px] bg-white py-3 px-12 rounded-2xl mt-5 text-secondary font-content text-xl border-black border-2  
        focus:outline-3 focus:-outline-offset-2 focus:outline-solid focus:outline-primary "
        type="text"
        name="query"
        id="query"
        value={query}
        placeholder="Search movies/shows"
        autoFocus
        onChange={(e) => setQuery(e.target.value)}
      />
      {isLoading && (
        <span className="absolute top-[50%] translate-y-[-50%] right-4 mt-2">
          <LoadingSpinner color="black" size={24} />
        </span>
      )}

      {!isLoading && query !== "" && (
        <button
          className="absolute top-[50%] translate-y-[-50%] right-4 mt-2 cursor-pointer"
          onClick={() => setQuery("")}
        >
          <MdClose color="red" size={32} />
        </button>
      )}
    </div>
  );
}
