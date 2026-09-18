import { useState, useEffect } from "react";
import {
  getScrollPosition,
  saveScrollPosition,
} from "../utils/scrollMemory.js";

export default function useScrollContainer(scrollContainer, id, data) {
  const [hasOverFlow, setHasOverFlow] = useState(false);
  const [isScrollable, setIsScrollable] = useState({
    left: false,
    right: true,
  });

  useEffect(() => {
    if (!scrollContainer.current) return;
    if (id)
      setTimeout(() => {
        const scrollPosition = getScrollPosition(id);
        scrollRow(scrollPosition);
        const container = scrollContainer.current;
        setIsScrollable({
          left: scrollPosition > 0,
          right: container.scrollWidth > scrollPosition + container.clientWidth,
        });
      }, 300);
    else resetScrollPosition();
    const handleOverFlow = () => {
      setHasOverFlow(
        scrollContainer.current.scrollWidth >
          scrollContainer.current.clientWidth,
      );
    };
    handleOverFlow();

    window.addEventListener("resize", handleOverFlow);

    return () => window.removeEventListener("resize", handleOverFlow);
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
    setIsScrollable({
      left: true,
      right:
        container.scrollWidth > nextCard.offsetLeft + container.clientWidth,
    });
  }

  function scrollLeft() {
    if (!scrollContainer?.current) return;
    const container = scrollContainer.current;
    scrollRow(-container.clientWidth);
    setIsScrollable({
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

  return {
    handleScroll,
    hasOverFlow,
    resetScrollPosition,
    scrollLeft,
    scrollRight,
    isScrollable,
  };
}
