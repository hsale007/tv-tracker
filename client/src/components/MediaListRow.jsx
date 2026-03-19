import { useRef } from "react";
import MediaCard from "./MediaCard.jsx";
import {
  FaChevronLeft,
  FaChevronRight,
  FaChevronCircleRight,
} from "react-icons/fa";
import { Link } from "react-router";
import { useEffect } from "react";
import { addToScrollMemory, getScrollPosition } from "../utils/scrollMemory.js";

export default function MediaListRow({ list, userLists, getLink }) {
  const scrollContainer = useRef(null);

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
      <Link to={getLink(list)}>
        <div className="flex gap-3 items-center hover:opacity-75">
          <h2 className="text-2xl text-primary font-heading font-bold ml-23">
            {list.title}
          </h2>
          <FaChevronCircleRight color="white" size={20} />
        </div>
      </Link>

      <div className="flex items-center">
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
