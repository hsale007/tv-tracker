import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useEffect, useLayoutEffect, useRef } from "react";
import useScrollContainer from "../../hooks/useScrollContainer";

function HorizontalScrollableContainer({
  isCollapsed,
  type = "media",
  data,
  id = null,
  scrollToRef,
  scrollTargetKey,
  children,
}) {
  const spacerRef = useRef(null);
  const scrollContainer = useRef(null);
  const isScrollingRef = useRef(null);

  const { handleScroll, scrollLeft, scrollRight, scrollStatus, scrollTo } =
    useScrollContainer(scrollContainer, id, data);

  useLayoutEffect(() => {
    const container = scrollContainer?.current;
    const scrollToElem = scrollToRef?.current;
    if (!scrollToElem || !container) return;

    if (
      spacerRef.current &&
      scrollToElem.offsetLeft + container.clientWidth > container.scrollWidth
    ) {
      const gap = parseFloat(window.getComputedStyle(container).columnGap) || 0;
      const spacerWidth =
        container.clientWidth - scrollToElem.offsetWidth - gap;
      spacerRef.current.style.width = `${spacerWidth}px`;
    }
    scrollTo(scrollToElem.offsetLeft);
  }, [data, scrollTargetKey, scrollTo, scrollToRef]);

  useEffect(() => {
    const spacer = spacerRef.current;
    const scroller = scrollContainer.current;
    if (!spacer || !scroller || !spacer.style.width) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (spacer.style.width === "0px") return;

        if (!entry.isIntersecting) {
          spacer.style.width = "0px";
        }
      },
      {
        root: scroller,
        threshold: 0,
        rootMargin: "0px",
      },
    );

    observer.observe(spacer);
    return () => observer.disconnect();
  }, []);

  const SIZE_CONFIG = {
    media: {
      width: "clamp(110px, 30vw, 220px)",
    },
    cast: {
      width: "clamp(90px, 23vw, 150px)",
    },
    episode: {
      width: "clamp(240px, 75vw, 400px)",
    },
    history: {
      width: "clamp(150px, 45vw, 300px)",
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
      className={`flex items-center relative ease-in-out transition-[max-height, opacity] duration-500 mt-2 px-2
          ${isCollapsed ? "opacity-0 max-h-0 overflow-hidden" : "max-h-[1000px] opacity-100"}`}
    >
      <div
        ref={scrollContainer}
        onScroll={() => {
          handleScroll();
        }}
        style={{
          "--item-width": SIZE_CONFIG[type].width,
        }}
        className={`flex overflow-x-auto hide-scrollbar snap-x snap-proximity sm:snap-mandatory gap-2 sm:gap-3 md:gap-4 lg:gap-5
           [&>*:not(.scroll-spacer)]:flex-[0_0_var(--item-width)] [&>*:not(.scroll-spacer)]:min-w-0 `}
      >
        {children}
        <div
          ref={spacerRef}
          aria-hidden="true"
          className="scroll-spacer w-0 shrink-0"
        />
      </div>
      {isScrollable && (
        <>
          <div className="absolute -left-13 z-10 group/button flex-1">
            <button
              disabled={!scrollStatus.left}
              className="hidden lg:flex cursor-pointer opacity-65 enabled:group-hover/row:opacity-100 enabled:group-hover/button:opacity-100 disabled:opacity-25 disabled:cursor-not-allowed"
              onClick={() => handleScrollClick(scrollLeft)}
            >
              <FaChevronLeft size={40} className="mb-7 text-content" />
            </button>
          </div>
          <div className="absolute -right-13 z-10 group/button flex-1">
            <button
              disabled={!scrollStatus.right}
              className="hidden lg:flex cursor-pointer opacity-65 enabled:group-hover/row:opacity-100 enabled:group-hover/button:opacity-100 disabled:opacity-25 disabled:cursor-not-allowed"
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
