import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function Dropdown({
  headerRef,
  isOpen,
  onClose,
  otherClassNames,
  align = "start",
  direction = "down",
  children,
  dropdownId,
  closeOnMouseLeave = false,
}) {
  console.log({ direction });
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();

    window.addEventListener("resize", updatePosition);

    return () => {
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    function handleScroll(e) {
      const dropdown = dropdownRef.current;
      if (dropdown?.contains(e.target)) return;
      onClose();
    }

    function handleClick(e) {
      const dropdown = dropdownRef.current;
      const header = headerRef.current;
      if (dropdown?.contains(e.target) || header?.contains(e.target)) return;
      onClose();
    }

    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }

    document.addEventListener("scroll", handleScroll, true);
    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("scroll", handleScroll, true);
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  function updatePosition() {
    const rect = headerRef?.current?.getBoundingClientRect();
    if (!rect) return;
    const { width: dropdownWidth, height: dropdownHeight } =
      dropdownRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const padding = 20;
    let left = align === "start" ? rect.left : rect.left - dropdownWidth + 20;
    left =
      align === "start"
        ? Math.min(viewportWidth - dropdownWidth - padding, left)
        : Math.max(padding, left - dropdownWidth);
    setDropdownPosition({
      top:
        direction === "down"
          ? rect.bottom + window.scrollY + 5
          : rect.top - dropdownHeight - 5,
      left,
    });
  }

  return createPortal(
    <div
      onMouseLeave={closeOnMouseLeave ? onClose : undefined}
      id={dropdownId}
      ref={dropdownRef}
      style={dropdownPosition}
      className={`z-99 absolute flex flex-col gap-4 bg-overlay px-5 py-3 rounded-2xl text-content custom-scrollbar 
              ${otherClassNames} ${isOpen ? "opacity-100 pointer-events-auto left-0" : "opacity-0 pointer-events-none left-99999"} transition-opacity duration-300`}
    >
      {children}
    </div>,
    document.body,
  );
}
