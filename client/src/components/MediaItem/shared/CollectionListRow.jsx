import { useRef } from "react";
import MediaCard from "../../MediaCard.jsx";
import { FaChevronCircleDown } from "react-icons/fa";
import useScrollContainer from "../../../hooks/useScrollContainer.js";
import useCollapsibleState from "../../../hooks/useCollapsibleState.js";
import HorizontalScrollableContainer from "../../HorizontalScrollableContainer.jsx";

export default function CollectionListRow({ list, userLists, slug }) {
  const scrollContainer = useRef(null);
  const { hasOverFlow, calculateScroll, handleScroll } = useScrollContainer(
    scrollContainer,
    slug,
    list,
  );
  const { isCollapsed, toggleCollapsed } = useCollapsibleState(
    slug,
    "collection",
  );
  if (isCollapsed === null) return null;

  return (
    <div className="flex flex-col gap-2 group/row w-full">
      <div className={`flex gap-3  items-center justify-between`}>
        <div className="flex gap-3">
          <button
            onClick={toggleCollapsed}
            className={`text-content font-heading text-2xl transition-transform ease-in-out cursor-pointer ${isCollapsed ? "rotate-0" : "rotate-180"}`}
          >
            <FaChevronCircleDown size={20} />
          </button>
          <div className="flex gap-3 items-center hover:opacity-75">
            <h2 className="text-2xl text-primary font-heading font-bold">
              {list.title}
            </h2>
          </div>
        </div>
      </div>

      <HorizontalScrollableContainer
        isCollapsed={isCollapsed}
        hasOverFlow={hasOverFlow}
        handleScroll={handleScroll}
        calculateScroll={calculateScroll}
        type={"media"}
        ref={scrollContainer}
      >
        {list.listItems.map((item) => (
          <MediaCard
            key={`${list.title}-${item.id}`}
            item={item}
            userLists={userLists}
          />
        ))}
      </HorizontalScrollableContainer>
    </div>
  );
}
