import { createPortal } from "react-dom";
import { useState, useRef, useEffect } from "react";

export default function MediaCardTooltip({ children, target }) {
  const [tooltipWidth, setTooltipWidth] = useState(0);
  const [tooltipHeight, setTooltipHeight] = useState(0);

  const tooltipRef = useRef(null);

  if (!target.current) return null;
  const rect = target.current.getBoundingClientRect();

  useEffect(() => {
    if (tooltipRef) {
      setTooltipWidth(tooltipRef.current.offsetWidth);
      setTooltipHeight(tooltipRef.current.offsetHeight);
    }
  }, []);

  return createPortal(
    <div
      ref={tooltipRef}
      style={{
        top: rect.top + window.scrollY - tooltipHeight,
        left: rect.left + rect.width / 2 + window.scrollX - tooltipWidth / 2,
        width: "max-content",
        maxWidth: rect.width - 20,
      }}
      className="absolute bg-black/75 mt-1 px-2 rounded-2xl transition-all duration-75 text-content font-content"
    >
      {children}
    </div>,
    document.body,
  );
}
