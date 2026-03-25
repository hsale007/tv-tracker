import { useRef, useEffect } from "react";
import MediaCard from "./MediaCard.jsx";
import {
  FaChevronLeft,
  FaChevronRight,
  FaChevronCircleRight,
  FaChevronCircleDown,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";
import { Link } from "react-router";
import EmptyUserLists from "./EmptyUserLists.jsx";
import useCollapsibleState from "../hooks/useCollapsibleState.js";
import useScrollContainer from "../hooks/useScrollContainer.js";
import HorizontalScrollableContianer from "./HorizontalScrollableContainer.jsx";

export default function MediaListRow({
  list,
  userLists,
  getLink,
  updateRowOrder,
  disabled,
  localStorageKey,
}) {
  const scrollContainer = useRef(null);
  const { hasOverFlow, calculateScroll, handleScroll } = useScrollContainer(
    scrollContainer,
    list.slug,
    list,
  );
  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    localStorageKey,
    list.slug,
  );

  useEffect(() => {
    console.log(scrollContainer?.current);
  }, []);

  const isUserList = list.type === "watchlist" || list.type === "favorites";

  return (
    <div className="flex flex-col gap-2 group/row w-full px-15">
      {/* Let user collapse/expand list */}
      <div className={`flex gap-3  items-center justify-between`}>
        <div className="flex gap-3">
          <button
            onClick={toggleCollapsed}
            className={`text-content font-heading text-2xl transition-transform ease-in-out cursor-pointer ${isCollapsed ? "rotate-0" : "rotate-180"}`}
          >
            <FaChevronCircleDown size={20} />
          </button>
          <Link
            to={getLink(list)}
            className={`${list.listItems.length === 0 ? "pointer-events-none" : "cursor-pointer"}`}
          >
            <div className="flex gap-3 items-center hover:opacity-75">
              <h2 className="text-2xl text-primary font-heading font-bold">
                {list.title}
              </h2>
              <FaChevronCircleRight
                className={`${list.listItems.length === 0 ? "cursor-not-allowed opacity-55" : "cursor-pointer opacity-100"} text-content`}
                size={20}
              />
            </div>
          </Link>
        </div>

        {/* Let user reorder lists */}
        <div className="flex gap-2">
          <button
            disabled={disabled.down}
            className={`${disabled.down ? "cursor-not-allowed opacity-55" : "cursor-pointer opacity-100"}`}
            onClick={() => updateRowOrder("down", list.slug)}
          >
            <FaChevronDown size={20} className="text-content" />
          </button>
          <button
            disabled={disabled.up}
            className={`${disabled.up ? "cursor-not-allowed opacity-55" : "cursor-pointer opacity-100"}`}
            onClick={() => updateRowOrder("up", list.slug)}
          >
            <FaChevronUp size={20} className="text-content" />
          </button>
        </div>
      </div>

      {!(isUserList && list.listItems.length === 0) && (
        <HorizontalScrollableContianer
          isCollapsed={isCollapsed}
          hasOverFlow={hasOverFlow}
          handleScroll={handleScroll}
          calculateScroll={calculateScroll}
          ref={scrollContainer}
        >
          {list.listItems.map((item) => (
            <MediaCard
              key={`${list.title}-${item.id}`}
              item={item}
              userLists={userLists}
            />
          ))}
        </HorizontalScrollableContianer>
      )}
      <div className="max-w-[1700px] ml-5 mt-2 ">
        {isUserList && list.listItems.length === 0 && (
          <EmptyUserLists type={list.type} />
        )}
      </div>
    </div>
  );
}
