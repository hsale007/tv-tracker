import { useState, useEffect } from "react";
import {
  addToScrollMemory,
  getScrollPosition,
  scrollMemory,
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
    console.log(scrollMemory);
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

  function calculateScroll() {
    if (!scrollContainer?.current) return;

    const container = scrollContainer.current;
    const containerWidth = container.clientWidth;
    const cardWidth = container.children[0].offsetWidth;
    const scrollAmount = Math.floor(containerWidth / cardWidth) * cardWidth;
    return scrollAmount;
  }

  function handleScroll(scrollAmount) {
    if (!scrollContainer?.current) return;
    const container = scrollContainer.current;
    if (id) {
      if (
        scrollAmount + getScrollPosition(id) > container.scrollWidth ||
        scrollAmount + getScrollPosition(id) < -2
      ) {
        return;
      }
      addToScrollMemory(id, scrollAmount);
    }

    scrollRow(scrollAmount);
  }

  function scrollRow(scrollAmount) {
    if (!scrollContainer?.current) return;
    scrollContainer.current.scrollBy({
      left: scrollAmount,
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

  return { handleScroll, calculateScroll, hasOverFlow, resetScrollPosition };
}
