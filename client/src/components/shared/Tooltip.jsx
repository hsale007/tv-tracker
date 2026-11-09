import { createPortal } from "react-dom";

export default function Tooltip({ label, elem }) {
  if (!elem) return null;
  const rect = elem.getBoundingClientRect();
  console.log(rect);
  return createPortal(
    <span
      style={{
        top: rect.bottom + 5,
        left: rect.left - 5,
      }}
      className={`z-100 fixed block whitespace-nowrap text-offset px-2 py-1 font-content text-sm 
     bg-black/75 rounded-lg transition-all duration-75`}
    >
      {label}
    </span>,
    document.body,
  );
}
