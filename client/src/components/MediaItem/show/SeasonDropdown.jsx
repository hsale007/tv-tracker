import { createPortal } from "react-dom";
import { useRef, useEffect } from "react";

export default function SeasonDropdown({
  children,
  headerRef,
  setIsSeasonPickerOpen,
}) {
  const dropDownRef = useRef(null);

  if (!headerRef) return null;
  const rect = headerRef.current.getBoundingClientRect();

  useEffect(() => {
    function closeDropdown(e) {
      if (!dropDownRef.current) return;

      if (headerRef.current.contains(e.target)) return;
      if (!dropDownRef.current.contains(e.target)) setIsSeasonPickerOpen(false);
    }

    document.addEventListener("mousedown", closeDropdown);

    return () => {
      document.removeEventListener("mousedown", closeDropdown);
    };
  }, []);

  return createPortal(
    <div
      ref={dropDownRef}
      style={{
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX - 20,
        minWidth: rect.width + 35,
      }}
      className="absolute flex flex-col gap-4 max-h-[200px] overflow-y-auto custom-scrollbar bg-black px-5 py-3 rounded-2xl transition-all duration-75 text-offset font-content"
    >
      {children}
    </div>,
    document.body,
  );
}
