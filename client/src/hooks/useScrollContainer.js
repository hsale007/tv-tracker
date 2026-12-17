import { useState, useLayoutEffect } from "react";
import {
  getScrollPosition,
  saveScrollPosition,
} from "../utils/scrollMemory.js";
import { useCallback } from "react";

export default function useScrollContainer(scrollContainer, id, data) {
  const [scrollStatus, setScrollStatus] = useState(() => {
    const scrollElem = scrollContainer.current;
    if (!id || !scrollElem)
      return {
        left: (scrollContainer.current?.scrollLeft ?? 0) > 10,
        right: true,
      };
    const scrollPosition = getScrollPosition(id);
    return {
      left: scrollPosition > 10,
      right: scrollElem.scrollWidth > scrollPosition + scrollElem.clientWidth,
    };
  });

  function scrollRow(scrollPosition) {
    if (!scrollContainer?.current) return;
    scrollContainer.current.scrollBy({
      left: scrollPosition,
      behavior: "smooth",
    });
  }

  // console.log("here i am in my scroll container");
  useLayoutEffect(() => {
    const scrollElem = scrollContainer.current;
    if (!scrollElem) return;

    // reset scroll position to prev scroll position
    if (id) {
      const scrollPosition = getScrollPosition(id);
      scrollRow(scrollPosition);
      setScrollStatus({
        left: scrollPosition > 10,
        right: scrollElem.scrollWidth > scrollPosition + scrollElem.clientWidth,
      });
    }

    console.log(
      "outside observer",
      scrollElem.clientWidth,
      scrollElem.offsetWidth,
    );

    const observer = new ResizeObserver(([entry]) => {
      const elem = entry.target;
      const isScrollable = elem.scrollWidth > elem.clientWidth;
      console.log(elem.scrollWidth, elem.clientWidth);
      setScrollStatus((prev) => {
        console.log({ prev });
        if ((prev.left || prev.right) === isScrollable) return prev;
        return { left: false, right: isScrollable };
      });
    });

    observer.observe(scrollElem);

    return () => observer.disconnect();
  }, [data, scrollContainer]);

  function scrollRight() {
    if (!scrollContainer?.current) return;

    const container = scrollContainer.current;
    const cards = [...container.children];
    const rightEdge = container.scrollLeft + container.clientWidth;
    const nextCard = cards.find((card) => {
      const cardStart = card.offsetLeft;
      const cardEnd = cardStart + card.offsetWidth;
      return (
        (cardStart < rightEdge && cardEnd > rightEdge) || cardStart >= rightEdge
      );
    });
    if (!nextCard) return;
    scrollRow(nextCard.offsetLeft - container.scrollLeft);
    setScrollStatus({
      left: true,
      right:
        container.scrollWidth > nextCard.offsetLeft + container.clientWidth,
    });
  }

  function scrollLeft() {
    if (!scrollContainer?.current) return;
    const container = scrollContainer.current;
    scrollRow(-container.clientWidth);
    setScrollStatus({
      left: container.scrollLeft - container.clientWidth > 0,
      right: true,
    });
  }

  function handleScroll() {
    if (!scrollContainer?.current || !id) return;
    const container = scrollContainer.current;
    saveScrollPosition(id, container.scrollLeft);
  }

  function resetScrollPosition() {
    if (!scrollContainer?.current) return;
    scrollContainer.current.scrollTo({
      left: 0,
      behavior: "instant",
    });
  }

  const scrollTo = useCallback(
    (left) => {
      if (!scrollContainer?.current) return;
      setScrollStatus((prevStatus) => ({ ...prevStatus, left: left > 10 }));
      scrollContainer.current.scrollTo({
        behavior: "auto",
        left,
      });
    },
    [scrollContainer],
  );

  return {
    handleScroll,
    resetScrollPosition,
    scrollLeft,
    scrollRight,
    scrollStatus,
    scrollTo,
  };
}
