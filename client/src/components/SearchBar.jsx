import LoadingSpinner from "./LoadingSpinner";

export default function SearchBar({
  searchParams,
  setSearchParams,
  isLoading,
}) {
  return (
    <div className="flex relative self-center ">
      <label htmlFor="query"></label>
      <input
        onClick={() => {
          if (!searchParams.get("type"))
            setSearchParams({ type: "multi" }, { replace: true });
        }}
        className="w-[500px] bg-white py-3 px-5 rounded-2xl mt-5 border-black border-2  
        focus:outline-2 focus:-outline-offset-2 focus:outline-solid focus:outline-red-500 "
        type="text"
        name="query"
        id="query"
        value={searchParams.get("query")}
        placeholder="Search movies/shows"
        autoFocus
        onChange={(e) =>
          setSearchParams(
            (prevParams) => {
              prevParams.set("query", e.target.value);
              return prevParams;
            },
            { replace: true },
          )
        }
      />
      {isLoading && (
        <span className="absolute top-[50%] translate-y-[-50%] right-4 mt-2">
          <LoadingSpinner color="black" size={32} />
        </span>
      )}
    </div>
  );
}
