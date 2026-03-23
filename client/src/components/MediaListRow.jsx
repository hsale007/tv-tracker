import { useRef } from "react";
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
import { useEffect, useState } from "react";
import { addToScrollMemory, getScrollPosition } from "../utils/scrollMemory.js";
import EmptyUserLists from "./EmptyUserLists.jsx";

export default function MediaListRow({
  list,
  userLists,
  getLink,
  updateRowOrder,
  disabled,
  localStorageKey,
}) {
  const scrollContainer = useRef(null);
  const [hasOverFlow, setHasOverFlow] = useState(null);

  const [isCollapsed, setIsCollapsed] = useState(null);

  useEffect(() => {
    function handleCollapsed() {
      const storage = JSON.parse(localStorage.getItem(localStorageKey)) || {};
      if (storage?.[list.slug]?.isCollapsed !== undefined) {
        setIsCollapsed(storage?.[list.slug]?.isCollapsed);
        return;
      }
      setIsCollapsed(false);
      localStorage.setItem(
        localStorageKey,
        JSON.stringify({
          ...storage,
          [list.slug]: { isCollapsed: false },
        }),
      );
    }

    handleCollapsed();
    if (!scrollContainer) return;
    setTimeout(() => {
      scrollRow(getScrollPosition(list.slug));
    }, 300);
    function handleOverFlow() {
      setHasOverFlow(
        scrollContainer.current.scrollWidth >
          scrollContainer.current.clientWidth,
      );
    }
    handleOverFlow();

    window.addEventListener("resize", handleOverFlow);

    return () => {
      window.removeEventListener("resize", handleOverFlow);
    };
  }, []);

  function calculateScroll() {
    const container = scrollContainer.current;
    const containerWidth = container.clientWidth;
    const cardWidth = container.children[0].offsetWidth;
    const scrollAmount = Math.floor(containerWidth / cardWidth) * cardWidth;

    return scrollAmount;
  }

  function handleScroll(scrollAmount) {
    const container = scrollContainer.current;
    if (
      scrollAmount + getScrollPosition(list.slug) > container.scrollWidth ||
      scrollAmount + getScrollPosition(list.slug) < -2
    ) {
      return;
    }
    addToScrollMemory(list.slug, scrollAmount);
    scrollRow(scrollAmount);
  }

  function scrollRow(scrollAmount) {
    if (!scrollContainer) return;
    scrollContainer.current.scrollBy({
      left: scrollAmount,
      behavior: "smooth",
    });
  }

  const isUserList = list.type === "watchlist" || list.type === "favorites";

  return (
    <div className="flex flex-col max-w-full gap-2 group/row">
      <div className="flex gap-3 ml-23 mr-40 items-center justify-between">
        <div className="flex gap-3">
          <button
            onClick={() => {
              setIsCollapsed(!isCollapsed);
              localStorage.setItem(
                localStorageKey,
                JSON.stringify({
                  ...JSON.parse(localStorage.getItem(localStorageKey)),
                  [list.slug]: { isCollapsed: !isCollapsed },
                }),
              );
            }}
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

      <div
        className={`flex items-center  overflow-hidden ease-in-out delay-150 ${isCollapsed ? "opacity-0 max-h-0 mb-6 transition-all" : "max-h-1000px opacity-100 transition-opacity"}`}
      >
        <button
          className={`cursor-pointer opacity-65 group-hover/row:opacity-100 py-10 px-5 ${hasOverFlow ? "visible" : "invisible"}`}
          onClick={() => {
            handleScroll(-calculateScroll());
          }}
        >
          <FaChevronLeft color="white" size={40} className="mb-7" />
        </button>

        <div
          ref={scrollContainer}
          className="grid grid-flow-col auto-cols-[200px] overflow-x-hidden hide-scrollbar"
        >
          {list.listItems.map((item) => (
            <MediaCard
              key={`${list.title}-${item.id}`}
              item={item}
              userLists={userLists}
            />
          ))}
        </div>
        {isUserList && list.listItems.length === 0 && (
          <EmptyUserLists type={list.type} />
        )}
        {hasOverFlow && (
          <button
            className="cursor-pointer opacity-65 group-hover/row:opacity-100 p-10"
            onClick={() => {
              handleScroll(calculateScroll());
            }}
          >
            <FaChevronRight color="white" size={40} className="mb-7" />
          </button>
        )}
      </div>
    </div>
  );
}
