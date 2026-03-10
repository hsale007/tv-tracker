export default function SearchBar({
  searchQuery,
  setSearchQuery,
  searchParams,
  setSearchParams,
}) {
  return (
    <div>
      <input
        onClick={() => {
          if (!searchParams.get("type")) setSearchParams({ type: "multi" });
        }}
        className="w-[500px] bg-white py-3 px-5 rounded-2xl mt-5 outline-2 -outline-offset-2 outline-solid outline-red-500"
        type="text"
        name="query"
        id="query"
        value={searchParams.get("query")}
        placeholder="Search movies/shows"
        autoFocus
        onChange={(e) =>
          setSearchParams((prevParams) => {
            prevParams.set("query", e.target.value);
            return prevParams;
          })
        }
      />
    </div>
  );
}
