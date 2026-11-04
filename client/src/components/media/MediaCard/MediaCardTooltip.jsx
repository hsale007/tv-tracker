import { createPortal } from "react-dom";
import { useState, useRef, useEffect } from "react";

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

  if (rect.right > document.documentElement.clientWidth || rect.left < 0)
    return null;

  return createPortal(
    <div
      ref={tooltipRef}
      style={{
        top: rect.top - tooltipSize.height - 9,
        left: rect.left + rect.width / 2 - tooltipSize.width / 2,
        maxWidth: rect.width,
      }}
      className="z-10 fixed bg-black/90 px-3 py-0.5 rounded-2xl transition-all duration-150 text-content font-content"
    >
      <div className="absolute left-1/2 top-full -translate-x-1/2 -translate-y-1/2 h-2.5 w-2.5 bg-black/90 rotate-45"></div>
      {children}
    </div>,
    document.body,
  );
}
