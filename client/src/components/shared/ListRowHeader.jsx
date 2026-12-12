import { Link } from "react-router";
import { FaChevronCircleRight, FaChevronCircleDown } from "react-icons/fa";

export default function ListRowHeader({
  title,
  hasItems,
  listLink,
  toggleCollapsed,
  isCollapsed,
}) {
  return (
    <div className="flex gap-3 ml-3 min-w-0">
      <button
        onClick={toggleCollapsed}
        className={`text-content font-heading text-2xl transition-transform duration-250 ease-in-out cursor-pointer shrink-0 ${isCollapsed ? "rotate-0" : "rotate-180"}`}
      >
        <FaChevronCircleDown className="size-3.5 sm:size-5" />
      </button>
      <Link
        to={listLink}
        className={`${!hasItems || !listLink ? "pointer-events-none" : "cursor-pointer"}`}
      >
        <div className="flex gap-3 items-center hover:opacity-75">
          <h2 className="text- sm:text-xl lg:text-2xl text-primary font-semibold">
            {title}
          </h2>
          <FaChevronCircleRight
            className={`${!hasItems || !listLink ? "cursor-not-allowed opacity-55" : "cursor-pointer opacity-100"} className="size-4 sm:size-5" text-content`}
          />
        </div>
      </Link>
    </div>
  );
}
