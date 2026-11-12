import { useState, useEffect, useLayoutEffect } from "react";
import {
  getScrollPosition,
  saveScrollPosition,
} from "../utils/scrollMemory.js";

export default function useScrollContainer(scrollContainer, id, data) {
  const [scrollStatus, setScrollStatus] = useState({
    left: scrollContainer.current?.scrollLeft > 0 || false,
    right: true,
  });

  useLayoutEffect(() => {
    const scrollElem = scrollContainer.current;
    if (!scrollElem) return;
    // reset scroll position to prev scroll position
    if (id) {
      const scrollPosition = getScrollPosition(id);
      scrollRow(scrollPosition);
      setScrollStatus({
        left: scrollPosition > 0,
        right: scrollElem.scrollWidth > scrollPosition + scrollElem.clientWidth,
      });
    }

    const observer = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        const elem = entry.target;
        const isScrollable = elem.scrollWidth > elem.clientWidth;
        setScrollStatus((prev) => {
          if ((prev.left || prev.right) === isScrollable) return prev;
          // //
          return { left: false, right: isScrollable };
        });
      });
    });

    observer.observe(scrollElem);

    return () => observer.disconnect();
  }, [data]);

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

  function scrollRow(scrollPosition) {
    if (!scrollContainer?.current) return;
    scrollContainer.current.scrollBy({
      left: scrollPosition,
      behavior: "smooth",
    });
  }

  function resetScrollPosition() {
    if (!scrollContainer?.current) return;
    scrollContainer.current.scrollTo({
      left: 0,
      behavior: "instant",
    });
  }

  function scrollTo(targetElem) {
    if (!targetElem?.current) return;
    console.log(targetElem?.current);
    setScrollStatus((prevStatus) => ({ ...prevStatus, left: true }));
    targetElem.current.scrollIntoView({
      behavior: "instant",
      inline: "start",
      block: "nearest",
    });
  }

  return {
    handleScroll,
    resetScrollPosition,
    scrollLeft,
    scrollRight,
    scrollStatus,
    scrollTo,
  };
}
