import { Link } from "react-router";
import { FaChevronCircleRight, FaChevronCircleDown } from "react-icons/fa";

export default function ListRowHeader({
  title,
  hasItems,
  listLink = null,
  toggleCollapsed,
  isCollapsed,
}) {
  return (
    <div className="flex gap-3 lg:ml-2">
      {isCollapsed != null && toggleCollapsed != null && (
        <button
          onClick={toggleCollapsed}
          className={`text-content font-heading text-2xl transition-transform duration-250 ease-in-out cursor-pointer shrink-0 ${isCollapsed ? "rotate-0" : "rotate-180"}`}
        >
          <FaChevronCircleDown className="size-3.5 sm:size-4.5" />
        </button>
      )}
      {listLink ? (
        <Link
          to={listLink}
          state={{ scrollToTop: true }}
          className={`${!hasItems || !listLink ? "pointer-events-none" : "cursor-pointer"}`}
        >
          <div className="flex gap-3 items-center hover:opacity-75">
            <h2 className="text-lg md:text-2xl lg:text-2xl text-primary font-bold">
              {title}
            </h2>
            <FaChevronCircleRight
              className={`${!hasItems || !listLink ? "cursor-not-allowed opacity-55" : "cursor-pointer opacity-100"} className="size-4 sm:size-5" text-content`}
            />
          </div>
        </Link>
      ) : (
        <h2 className="text-lg md:text-xl lg:text-2xl text-primary font-bold">
          {title}
        </h2>
      )}
    </div>
  );
}
