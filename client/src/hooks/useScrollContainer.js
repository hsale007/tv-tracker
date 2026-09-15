import { useState, useEffect } from "react";
import {
  addToScrollMemory,
  getScrollPosition,
  saveScrollPosition,
} from "../utils/scrollMemory.js";

export default function useScrollContainer(scrollContainer, id, data) {
  const [hasOverFlow, setHasOverFlow] = useState(false);

  useEffect(() => {
    if (!scrollContainer.current) return;
    if (id)
      setTimeout(() => {
        scrollRow(getScrollPosition(id));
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
  }

  function scrollLeft() {
    if (!scrollContainer?.current) return;
    const container = scrollContainer.current;
    scrollRow(-container.clientWidth);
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
  };
}
