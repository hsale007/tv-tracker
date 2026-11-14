import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import useScrollContainer from "../../hooks/useScrollContainer";

function HorizontalScrollableContainer({
  isCollapsed,
  type = "media",
  data,
  id = null,
  scrollToRef,
  children,
}) {
  const spacerRef = useRef(null);
  const scrollContainer = useRef(null);
  const isScrollingRef = useRef(null);

  const { handleScroll, scrollLeft, scrollRight, scrollStatus, scrollTo } =
    useScrollContainer(scrollContainer, id, data);

  useLayoutEffect(() => {
    console.log(scrollToRef);
    if (!scrollToRef?.current || !scrollContainer.current) return;
    console.log("scrolling to current episode");
    if (spacerRef.current) {
      const spacerWidth =
        scrollToRef.current.offsetLeft +
        scrollContainer.current.clientWidth -
        scrollContainer.current.scrollWidth;
      console.log(spacerWidth);
      if (spacerWidth > 0)
        spacerRef.current.style.width = `${Math.ceil(spacerWidth / scrollToRef.current.offsetWidth) * scrollToRef.current.offsetWidth}px`;
    }
    scrollTo(scrollToRef);
    console.log({
      scrollLeft: scrollContainer.current?.scrollLeft,
      scrollWidth: scrollContainer.current?.scrollWidth,
      clientWidth: scrollContainer.current?.clientWidth,
      cardWidth: scrollToRef.current.offsetWidth,
      cardPost: scrollToRef.current.offsetLeft,
    });
  }, []);

  useEffect(() => {
    const spacer = spacerRef.current;
    const scroller = scrollContainer.current;
    if (!spacer || !scroller || !spacer.style.width) return;
    console.log("CREATING OBSERVER");
    console.log(spacer.style);
    const observer = new IntersectionObserver(
      ([entry]) => {
        console.log(entry);
        if (!entry.isIntersecting) {
          // console.log("i dont feel so good... i dont want to go");
          spacer.style.width = "0px";
          observer.disconnect();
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
      width: "220px",
    },
    cast: {
      width: "150px",
    },
    episode: {
      width: "400px",
    },
    history: {
      width: "300px",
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
        onScroll={() => {
          spacerRef.current = null;
          handleScroll();
        }}
        style={{
          "--item-width": SIZE_CONFIG[type].width,
        }}
        className={`flex [&>*:not(.scroll-spacer)]:basis-(--item-width) [&>*:not(.scroll-spacer)]:shrink-0 [&>*:not(.scroll-spacer)]:grow-0 [&>*:not(.scroll-spacer)]:min-w-0 overflow-x-auto hide-scrollbar snap-x snap-mandatory gap-5`}
      >
        {children}
        <div
          ref={spacerRef}
          aria-hidden="true"
          className="scroll-spacer w-0 shrink-0"
        ></div>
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
