import { createPortal } from "react-dom";
import { useState, useRef, useEffect, useLayoutEffect } from "react";

export default function MediaCardTooltip({ children, card }) {
  const [tooltipSize, setToolTipSize] = useState({ height: 0, width: 0 });
  const tooltipRef = useRef(null);
  useEffect(() => {
    const tooltip = tooltipRef.current;
    if (tooltip)
      setToolTipSize({
        height: tooltip.offsetHeight,
        width: tooltip.offsetWidth,
      });
  }, []);

  const rect = card.current?.getBoundingClientRect();
  if (!card.current || !rect) return null;

  return createPortal(
    <div
      ref={tooltipRef}
      style={{
        top: rect.top - tooltipSize.height - 4,
        left: rect.left + rect.width / 2 - tooltipSize.width / 2,
        maxWidth: rect.width,
      }}
      className="fixed bg-black/90 px-3 py-0.5 rounded-2xl transition-all duration-150 text-content font-content"
    >
      {children}
    </div>,
    document.body,
  );
}
