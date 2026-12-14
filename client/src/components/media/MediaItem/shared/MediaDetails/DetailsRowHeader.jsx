export default function DetailsRowHeader({
  title,
  isExpand = false,
  viewMore,
  setViewMore,
}) {
  return (
    <div className="flex gap-4 items-center">
      <h3 className="text-content font-heading text-md md:text-lg font-bold">
        {title}
      </h3>
      {isExpand && (
        <button
          className="text-xs font-bold whitespace-nowrap bg-primary rounded-2xl px-1.5 py-0.5 text-content cursor-pointer hover:opacity-70"
          onClick={() => setViewMore((prevViewMore) => !prevViewMore)}
        >
          {viewMore ? "Show Less" : "Show More"}
        </button>
      )}
    </div>
  );
}
