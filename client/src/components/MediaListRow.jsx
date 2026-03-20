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
import useAuth from "../hooks/useAuth.js";

export default function MediaListRow({
  list,
  userLists,
  getLink,
  updateRowOrder,
  disabled,
}) {
  const scrollContainer = useRef(null);
  const userAuth = useAuth();

  const [isCollapsed, setIsCollapsed] = useState(null);

  useEffect(() => {
    if (!userAuth.isLoading && isCollapsed === null) {
      const storage =
        JSON.parse(
          localStorage.getItem(
            `discoverRowPrefs_${userAuth.data?.id || "guest"}`,
          ),
        ) || {};
      if (storage?.[list.slug]?.isCollapsed !== undefined) {
        setIsCollapsed(storage?.[list.slug]?.isCollapsed);
        return;
      }
      setIsCollapsed(false);
      localStorage.setItem(
        `discoverRowPrefs_${userAuth.data?.id || "guest"}`,
        JSON.stringify({
          ...storage,
          [list.slug]: { isCollapsed: false },
        }),
      );
    }
  }, [userAuth.isLoading]);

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
    scrollContainer.current.scrollBy({
      left: scrollAmount,
      behavior: "smooth",
    });
  }

  useEffect(() => {
    setTimeout(() => {
      scrollRow(getScrollPosition(list.slug));
    }, 300);
  }, []);

  return (
    <div className="flex flex-col max-w-full gap-2 group/row">
      <div className="flex gap-3 ml-23 mr-40 items-center justify-between">
        <div className="flex gap-3">
          <button
            onClick={() => {
              setIsCollapsed(!isCollapsed);
              localStorage.setItem(
                `discoverRowPrefs_${userAuth.data?.id || "guest"}`,
                JSON.stringify({
                  ...JSON.parse(
                    localStorage.getItem(
                      `discoverRowPrefs_${userAuth.data?.id || "guest"}`,
                    ),
                  ),
                  [list.slug]: { isCollapsed: !isCollapsed },
                }),
              );
            }}
            className={`text-content font-heading text-2xl transition-transform ease-in-out cursor-pointer ${isCollapsed ? "rotate-0" : "rotate-180"}`}
          >
            <FaChevronCircleDown size={18} />
          </button>
          <Link to={getLink(list)}>
            <div className="flex gap-3 items-center hover:opacity-75">
              <h2 className="text-2xl text-primary font-heading font-bold">
                {list.title}
              </h2>
              <FaChevronCircleRight color="white" size={18} />
            </div>
          </Link>
        </div>
        <div className="flex gap-2">
          <button
            disabled={disabled.down}
            className={`${disabled.down ? "cursor-not-allowed opacity-20" : "cursor-pointer opacity-100"}`}
            onClick={() => updateRowOrder("down", list.slug)}
          >
            <FaChevronDown size={18} className="text-content" />
          </button>
          <button
            disabled={disabled.up}
            className={`${disabled.up ? "cursor-not-allowed opacity-20" : "cursor-pointer opacity-100"}`}
            onClick={() => updateRowOrder("up", list.slug)}
          >
            <FaChevronUp size={18} className="text-content" />
          </button>
        </div>
      </div>

      <div
        className={`flex items-center  overflow-hidden ease-in-out delay-150 ${isCollapsed ? "opacity-0 max-h-0 mb-10 transition-all" : "max-h-1000px opacity-100 transition-opacity"}`}
      >
        <button
          className="cursor-pointer opacity-65 group-hover/row:opacity-100 py-10 px-5"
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
        <button
          className="cursor-pointer opacity-65 group-hover/row:opacity-100 p-10"
          onClick={() => {
            handleScroll(calculateScroll());
          }}
        >
          <FaChevronRight color="white" size={40} className="mb-7" />
        </button>
      </div>
    </div>
  );
}
