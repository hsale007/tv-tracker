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

  const { handleScroll, scrollLeft, scrollRight, scrollStatus } =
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
  const isScrollable = scrollStatus.left || scrollStatus.right;
  function handleScrollClick(scrollFunc) {
    if (isScrollingRef.current !== null) return;
    scrollFunc();
    isScrollingRef.current = setTimeout(() => {
      isScrollingRef.current = null;
    }, 300);
  }
  return (
    <div
      className={`flex w-full relative items-center gap-2 ease-in-out transition-[max-height, opacity] duration-500 mt-2 px-2
          ${isCollapsed ? "opacity-0 max-h-0 overflow-hidden" : "max-h-[1000px] opacity-100"}`}
    >
      <div
        ref={scrollContainer}
        onScroll={handleScroll}
        className={`grid grid-flow-col ${SIZE_CONFIG[type].col} overflow-x-auto hide-scrollbar snap-x snap-mandatory gap-5`}
      >
        {children}
      </div>
      {isScrollable && (
        <>
          <div className="absolute -left-13 z-10 group/button h-full flex items-center">
            <button
              disabled={!scrollStatus.left}
              className="cursor-pointer opacity-65 enabled:group-hover/row:opacity-100 enabled:group-hover/button:opacity-100 disabled:opacity-25 disabled:cursor-not-allowed"
              onClick={() => handleScrollClick(scrollLeft)}
            >
              <FaChevronLeft size={40} className="mb-7 text-content" />
            </button>
          </div>
          <div className="absolute -right-13 z-10 group/button h-full flex items-center">
            <button
              disabled={!scrollStatus.right}
              className="cursor-pointer opacity-65 enabled:group-hover/row:opacity-100 enabled:group-hover/button:opacity-100 disabled:opacity-25 disabled:cursor-not-allowed"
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
