export default function SearchFilter({ typeFilter, changeFilter }) {
  const options = ["media", "show", "movie"];
  const activeIndex = options.indexOf(typeFilter);
  return (
    <div className="relative flex justify-around items-center rounded-2xl py-3">
      <div
        className="absolute top-2.5 bottom-2.5 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-primary/80 z-2 transition-transform duration-300"
        style={{ transform: `translateX(${activeIndex * 100}%)` }}
      />
      {options.map((option) => (
        <button
          key={option}
          disabled={typeFilter === option}
          onClick={() => changeFilter(option)}
          className={`z-10 grow py-2 rounded-2xl enabled:cursor-pointer text-content font-heading font-medium tracking-wider text-sm md:text-base enabled:hover:opacity-70`}
        >
          {option === "media"
            ? "Media"
            : option === "show"
              ? "Shows"
              : "Movies"}
        </button>
      ))}
    </div>
  );
}
