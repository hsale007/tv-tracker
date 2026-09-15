import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useRef } from "react";
import useScrollContainer from "../../hooks/useScrollContainer";

function HorizontalScrollableContainer({
  isCollapsed,
  type = "media",
  data,
  id = null,
  children,
}) {
  const scrollContainer = useRef(null);
  const isScrollingRef = useRef(null);

  const { hasOverFlow, handleScroll, scrollLeft, scrollRight, isScrollable } =
    useScrollContainer(scrollContainer, id, data);

  const SIZE_CONFIG = {
    media: {
      col: `auto-cols-(--media-width)`,
    },
    cast: {
      col: "auto-cols-(--cast-width)",
    },
    episode: {
      col: "auto-cols-(--episode-width)",
    },
    history: {
      col: "auto-cols-(--history-width)",
    },
  };

  function handleScrollClick(scrollFunc) {
    if (isScrollingRef.current) return;
    scrollFunc();
    isScrollingRef.current = setTimeout(() => {
      isScrollingRef.current = null;
    }, 300);
  }

  return (
    <div
      className={`flex w-full relative items-center gap-2 ease-in-out overflow-hidden transition-[max-height, opacity] motion-reduce:transition-none duration-300 mt-2 px-2
          ${isCollapsed ? "opacity-0 max-h-0" : "max-h-[1000px] opacity-100"}`}
    >
      <div
        ref={scrollContainer}
        onScroll={handleScroll}
        className={`grid grid-flow-col ${SIZE_CONFIG[type].col} overflow-x-auto hide-scrollbar snap-x snap-mandatory gap-5`}
      >
        {children}
      </div>
      {hasOverFlow && (
        <>
          <div className="absolute -left-16 z-10">
            <button
              disabled={!isScrollable.left}
              className="cursor-pointer opacity-65 enabled:group-hover/row:opacity-100 disabled:opacity-25 disabled:cursor-not-allowed"
              onClick={() => handleScrollClick(scrollLeft)}
            >
              <FaChevronLeft size={40} className="mb-7 text-content" />
            </button>
          </div>
          <div className="absolute -right-16 z-10">
            <button
              disabled={!isScrollable.right}
              className="cursor-pointer opacity-65 enabled:group-hover/row:opacity-100 disabled:opacity-25 disabled:cursor-not-allowed"
              onClick={() => handleScrollClick(scrollRight)}
            >
              <FaChevronRight size={40} className="mb-7 text-content" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default HorizontalScrollableContainer;
