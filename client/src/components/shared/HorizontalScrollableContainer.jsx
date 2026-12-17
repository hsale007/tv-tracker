import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useEffect, useLayoutEffect, useRef } from "react";
import useScrollContainer from "../../hooks/useScrollContainer";

function HorizontalScrollableContainer({
  isCollapsed,
  id = null,
  data,
  type = "media",
  scrollToRef,
  scrollTargetKey,
  children,
  hasScrolledRef,
}) {
  const scrollContainer = useRef(null);
  const scrollTimeoutRef = useRef(null);
  //  used if row starts at inital card that is torwards the end and there is not enough space for it to be left aligned (i.e next up)
  const spacerRef = useRef(null);
  console.log({ data });
  const { handleScroll, scrollLeft, scrollRight, scrollStatus, scrollTo } =
    useScrollContainer(scrollContainer, id, data);

  // console.log("here i am in my horizaontal container");

  // scroll to selected card / create spacer if needed
  useLayoutEffect(() => {
    if (hasScrolledRef?.current) return;
    const container = scrollContainer.current;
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
    if (hasScrolledRef) hasScrolledRef.current = true;
  }, [scrollTargetKey, scrollToRef, scrollTo]);

  // remove spacer once user scrolls away from it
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
      width: "clamp(240px, 37vw, 380px)",
    },
    history: {
      width: "clamp(240px, 37vw, 380px)",
    },
  };

  const isScrollable = scrollStatus.left || scrollStatus.right;

  function handleScrollClick(scrollFunc) {
    if (scrollTimeoutRef.current !== null) return;
    scrollFunc();
    scrollTimeoutRef.current = setTimeout(() => {
      scrollTimeoutRef.current = null;
    }, 300);
  }

  return (
    <div
      inert={isCollapsed}
      className={`relative transition-opacity lg:px-3
         ${isCollapsed ? "opacity-0 duration-300" : "opacity-100 duration-700"}`}
    >
      {isScrollable && (
        <>
          <div className="absolute top-1/2 -translate-y-1/2 -left-10 z-10 group/button">
            <button
              disabled={!scrollStatus.left}
              className="hidden mb-10 lg:flex cursor-pointer opacity-65 enabled:group-hover/row:opacity-100 enabled:group-hover/button:opacity-100 disabled:opacity-25 disabled:cursor-not-allowed"
              onClick={() => handleScrollClick(scrollLeft)}
            >
              <FaChevronLeft size={40} className="text-content" />
            </button>
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 -right-10 z-10 group/button">
            <button
              disabled={!scrollStatus.right}
              className="hidden mb-10 lg:flex cursor-pointer opacity-65 enabled:group-hover/row:opacity-100 enabled:group-hover/button:opacity-100 disabled:opacity-25 disabled:cursor-not-allowed"
              onClick={() => handleScrollClick(scrollRight)}
            >
              <FaChevronRight size={40} className="text-content" />
            </button>
          </div>
        </>
      )}
      <div
        className={`grid transition-[grid-template-rows] ease-in-out relative 
          ${isCollapsed ? "grid-rows-[0fr] duration-500" : "grid-rows-[1fr] duration-500"}`}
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
      </div>
    </div>
  );
}

export default HorizontalScrollableContainer;
