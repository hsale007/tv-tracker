import { Link } from "react-router";
import { FaChevronCircleRight, FaChevronCircleDown } from "react-icons/fa";

export default function ListRowHeader({
  title,
  hasItems,
  listLink,
  toggleCollapsed,
  isCollapsed,
}) {
  console.log(listLink);
  return (
    <div className="flex gap-3">
      <button
        onClick={toggleCollapsed}
        className={`text-content font-heading text-2xl transition-transform ease-in-out cursor-pointer ${isCollapsed ? "rotate-0" : "rotate-180"}`}
      >
        <FaChevronCircleDown size={20} />
      </button>
      <Link
        to={listLink}
        className={`${!hasItems || !listLink ? "pointer-events-none" : "cursor-pointer"}`}
      >
        <div className="flex gap-3 items-center hover:opacity-75">
          <h2 className="text-2xl text-primary font-heading font-bold">
            {title}
          </h2>
          <FaChevronCircleRight
            className={`${!hasItems || !listLink ? "cursor-not-allowed opacity-55" : "cursor-pointer opacity-100"} text-content`}
            size={20}
          />
        </div>
      </Link>
    </div>
  );
}
