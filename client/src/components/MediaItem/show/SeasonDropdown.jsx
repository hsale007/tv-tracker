import { createPortal } from "react-dom";
import { useState, useRef, useEffect } from "react";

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
        left: rect.left + window.scrollX - 10,
        minWidth: rect.width,
      }}
      className="absolute flex flex-col gap-3 max-h-[150px] overflow-y-auto custom-scrollbar bg-black p-3 rounded-2xl transition-all duration-75 text-offset font-content"
    >
      {children}
    </div>,
    document.body,
  );
}
