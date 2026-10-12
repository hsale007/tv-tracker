export default function SearchFilter({ typeFilter, changeFilter }) {
  return (
    <div className="flex justify-around  rounded-2xl py-1">
      <button
        disabled={typeFilter === "media"}
        onClick={() => changeFilter("media")}
        className="cursor-pointer text-content font-content tracking-wider text-lg"
      >
        Media
      </button>
      <button
        disabled={typeFilter === "show"}
        onClick={() => changeFilter("show")}
        className="cursor-pointer text-content font-content tracking-wider text-lg"
      >
        Shows
      </button>
      <button
        disabled={typeFilter === "movie"}
        onClick={() => changeFilter("movie")}
        className="cursor-pointer text-content font-content tracking-wider text-lg"
      >
        Movies
      </button>
    </div>
  );
}
