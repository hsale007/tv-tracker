import { createPortal } from "react-dom";
import { useState, useRef, useLayoutEffect } from "react";

export default function MediaCardTooltip({ children, cardElem }) {
  const [tooltipSize, setToolTipSize] = useState({ height: 0, width: 0 });
  const tooltipRef = useRef(null);
  useLayoutEffect(() => {
    const tooltip = tooltipRef.current;
    if (tooltip)
      setToolTipSize({
        height: tooltip.offsetHeight,
        width: tooltip.offsetWidth,
      });
  }, []);

  const rect = cardElem.current?.getBoundingClientRect();
  if (!rect) return null;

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
      className="z-20 fixed bg-overlay px-3 py-0.5 rounded-2xl transition-all duration-200 pointer-events-none text-overlay-content font-content "
    >
      {children}
    </div>,
    document.body,
  );
}
