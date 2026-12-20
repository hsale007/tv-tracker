import { useLayoutEffect } from "react";
import { useState } from "react";
import { createPortal } from "react-dom";

export default function Tooltip({ label, targetRef, targetElem }) {
  const [rect, setRect] = useState(null);

  useLayoutEffect(() => {
    const elem = targetRef?.current ?? targetElem;
    if (!elem) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRect(elem.getBoundingClientRect());
  }, [targetElem, targetRef]);

  if (!rect) return null;

  return createPortal(
    <span
      style={{
        top: rect.bottom,
        left: rect.left,
      }}
      className={`z-100 fixed block whitespace-nowrap text-overlay-content px-2 py-1 text-sm 
     bg-overlay rounded-lg transition-all duration-75`}
    >
      {label}
    </span>,
    document.body,
  );
}
