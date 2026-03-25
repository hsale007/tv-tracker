import { useState, useEffect } from "react";
import {
  addToScrollMemory,
  getScrollPosition,
  scrollMemory,
} from "../utils/scrollMemory.js";

export default function useScrollContainer(scrollContainer, id, list) {
  const [hasOverFlow, setHasOverFlow] = useState(null);
  console.log("My scroll container : ", scrollContainer?.current?.scrollWidth);
  console.log(scrollMemory);
  useEffect(() => {
    if (!scrollContainer.current) return;
    console.log("in here");
    console.log(
      scrollContainer.current.scrollWidth,
      scrollContainer.current.clientWidth,
    );
    setTimeout(() => {
      scrollRow(getScrollPosition(id));
    }, 300);
    function handleOverFlow() {
      setHasOverFlow(
        scrollContainer.current.scrollWidth >
          scrollContainer.current.clientWidth,
      );
    }
    handleOverFlow();

    window.addEventListener("resize", handleOverFlow);

    return () => {
      window.removeEventListener("resize", handleOverFlow);
    };
  }, []);

  function calculateScroll() {
    if (!scrollContainer) return;

    const container = scrollContainer.current;
    const containerWidth = container.clientWidth;
    const cardWidth = container.children[0].offsetWidth;
    const scrollAmount = Math.floor(containerWidth / cardWidth) * cardWidth;

    return scrollAmount;
  }

  function handleScroll(scrollAmount) {
    if (!scrollContainer) return;

    const container = scrollContainer.current;
    if (
      scrollAmount + getScrollPosition(list.slug) > container.scrollWidth ||
      scrollAmount + getScrollPosition(list.slug) < -2
    ) {
      return;
    }
    addToScrollMemory(id, scrollAmount);
    scrollRow(scrollAmount);
  }

  function scrollRow(scrollAmount) {
    if (!scrollContainer) return;
    scrollContainer.current.scrollBy({
      left: scrollAmount,
      behavior: "smooth",
      list,
    });
  }

  return { handleScroll, calculateScroll, hasOverFlow };
}
