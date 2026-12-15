import { createPortal } from "react-dom";

export default function Tooltip({ label, elem }) {
  if (!elem) return null;
  const rect = elem.getBoundingClientRect();
  return createPortal(
    <span
      style={{
        top: rect.bottom + 5,
        left: rect.left - 5,
      }}
      className={`z-100 fixed block whitespace-nowrap text-content px-2 py-1 text-sm 
     bg-surface rounded-lg transition-all duration-75`}
    >
      {label}
    </span>,
    document.body,
  );
}
