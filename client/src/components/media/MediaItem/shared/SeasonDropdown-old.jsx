import { createPortal } from "react-dom";
import { useRef, useEffect } from "react";

export default function SeasonDropdown({
  children,
  headerElem,
  setIsSeasonPickerOpen,
}) {
  const dropDownRef = useRef(null);

  useEffect(() => {
    function closeDropdown(e) {
      if (!dropDownRef.current || headerElem.contains(e.target)) return;
      if (!dropDownRef.current.contains(e.target)) setIsSeasonPickerOpen(false);
    }

    document.addEventListener("mousedown", closeDropdown);

    return () => {
      document.removeEventListener("mousedown", closeDropdown);
    };
  }, [headerElem, setIsSeasonPickerOpen]);

  if (!headerElem) return null;
  const rect = headerElem.getBoundingClientRect();

  return createPortal(
    <div
      ref={dropDownRef}
      style={{
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX - 20,
        width: rect.width + 35,
      }}
      className="z-10 absolute flex flex-col gap-4 max-h-[200px] overflow-y-auto custom-scrollbar bg-black px-5 py-3 rounded-2xl text-offset font-content"
    >
      {children}
    </div>,
    document.body,
  );
}
