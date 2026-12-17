import { createPortal } from "react-dom";

export default function Tooltip({ label, targetRef, targetElem }) {
  const elem = targetRef?.current ?? targetElem;
  if (!elem) return null;
  const rect = elem.getBoundingClientRect();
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
