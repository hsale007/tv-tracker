import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useRef } from "react";
import useScrollContainer from "../hooks/useScrollContainer";

function HorizontalScrollableContainer({
  isCollapsed,
  children,
  type = "media",
  data,
  id = null,
}) {
  const scrollContainer = useRef(null);

  console.log(id);
  const { hasOverFlow, calculateScroll, handleScroll } = useScrollContainer(
    scrollContainer,
    id,
    data,
  );

  const SIZE_CONFIG = {
    media: {
      col: "auto-cols-[200px]",
    },
    cast: {
      col: "auto-cols-[150px]",
    },
    episode: {
      col: "auto-cols-[px]",
    },
  };

  return (
    <>
      <div
        className={`flex w-full relative items-center gap-2 ease-in-out transition-all duration-300 mt-2 
          ${isCollapsed ? "opacity-0 max-h-0 overflow-hidden" : "max-h-1000px opacity-100"}`}
      >
        <div
          ref={scrollContainer}
          className={`grid grid-flow-col ${SIZE_CONFIG[type].col} overflow-x-hidden hide-scrollbar snap-x snap-mandatory w-full gap-5`}
        >
          {children}
        </div>
        {hasOverFlow && (
          <div className="absolute -left-16 z-10">
            <button
              className="cursor-pointer opacity-65 group-hover/row:opacity-100 "
              onClick={() => {
                handleScroll(-calculateScroll());
              }}
            >
              <FaChevronLeft size={40} className="mb-7 text-content" />
            </button>
          </div>
        )}

        {hasOverFlow && (
          <div className="absolute -right-16 z-10">
            <button
              className="cursor-pointer opacity-65 group-hover/row:opacity-100 "
              onClick={() => {
                handleScroll(calculateScroll());
              }}
            >
              <FaChevronRight size={40} className="mb-7 text-content" />
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export default HorizontalScrollableContainer;
