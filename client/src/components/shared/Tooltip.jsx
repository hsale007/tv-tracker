import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function Tooltip({ label, elem }) {
  const [tooltipSize, setToolTipSize] = useState({ height: 0, width: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const tooltipRef = useRef(null);

  useEffect(() => {
    if (!elem) return;

    const handleMouseEnter = () => setIsHovered(true);
    const handleMouseLeave = () => setIsHovered(false);

    elem.addEventListener("mouseenter", handleMouseEnter);
    elem.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      elem.removeEventListener("mouseenter", handleMouseEnter);
      elem.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [elem]);

  useLayoutEffect(() => {
    const tooltip = tooltipRef.current;
    if (tooltip && isHovered)
      setToolTipSize({
        height: tooltip.offsetHeight,
        width: tooltip.offsetWidth,
      });
  }, [isHovered]);

  console.log("in here", elem, isHovered);
  if (!elem || !isHovered) return null;
  const rect = elem.getBoundingClientRect();

  return createPortal(
    <span
      ref={tooltipRef}
      style={{
        top: rect.bottom,
        left: rect.left,
      }}
      className="z-100 fixed block whitespace-nowrap text-offset px-3 py-1 font-content text-sm 
     bg-black/75 rounded-lg transition-all duration-75"
    >
      {label}
    </span>,
    document.body,
  );
}
