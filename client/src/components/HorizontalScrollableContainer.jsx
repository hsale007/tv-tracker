import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

export default function HorizontalScrollableContianer({
  isCollapsed,
  hasOverFlow,
  scrollContainer,
  handleScroll,
  calculateScroll,
  children,
  cardSize = 200,
}) {
  return (
    <>
      <div
        className={`flex  items-center gap-2 overflow-hidden ease-in-out delay-150 ${isCollapsed ? "opacity-0 max-h-0 mb-6 transition-all" : "max-h-1000px opacity-100 transition-opacity"}`}
      >
        {hasOverFlow && (
          <div>
            <button
              className="cursor-pointer opacity-65 group-hover/row:opacity-100 "
              onClick={() => {
                handleScroll(-calculateScroll());
              }}
            >
              <FaChevronLeft color="white" size={40} className="mb-7" />
            </button>
          </div>
        )}
        <div
          ref={scrollContainer}
          className={`grid grid-flow-col auto-cols-[${cardSize}px] overflow-x-hidden hide-scrollbar snap-x snap-mandatory w-full max-w-list-rows gap-5`}
        >
          {children}
        </div>
        {hasOverFlow && (
          <div>
            <button
              className="cursor-pointer opacity-65 group-hover/row:opacity-100 "
              onClick={() => {
                handleScroll(calculateScroll());
              }}
            >
              <FaChevronRight color="white" size={40} className="mb-7" />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
