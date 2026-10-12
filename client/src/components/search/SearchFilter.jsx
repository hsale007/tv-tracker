export default function SearchFilter({ typeFilter, changeFilter }) {
  return (
    <div className="flex justify-around items-center rounded-2xl py-3">
      <button
        disabled={typeFilter === "media"}
        onClick={() => changeFilter("media")}
        className={`grow py-2 rounded-2xl cursor-pointer text-content font-heading font-medium tracking-wider text-md border-[#4a393d] ${typeFilter === "media" ? "bg-primary/80" : ""}`}
      >
        Media
      </button>
      <button
        disabled={typeFilter === "show"}
        onClick={() => changeFilter("show")}
        className={`grow py-2 rounded-2xl cursor-pointer text-content font-heading font-medium tracking-wider text-md border-[#4a393d] ${typeFilter === "show" ? "bg-primary/80" : ""}`}
      >
        Shows
      </button>
      <button
        disabled={typeFilter === "movie"}
        onClick={() => changeFilter("movie")}
        className={`grow py-2 rounded-2xl cursor-pointer text-content font-heading font-medium tracking-wider text-md border-[#4a393d] ${typeFilter === "movie" ? "bg-primary/80" : ""}`}
      >
        Movies
      </button>
    </div>
  );
}
