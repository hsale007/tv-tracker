import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function Dropdown({
  headerRef,
  isOpen,
  close,
  otherClassNames,
  align,
  children,
}) {
  const [dropdownPosition, setDropdownPosition] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    function handleScroll(e) {
      const dropdown = dropdownRef.current;
      if (dropdown?.contains(e.target)) return;
      close();
    }

    function handleClick(e) {
      const dropdown = dropdownRef.current;
      const header = headerRef.current;
      if (dropdown?.contains(e.target) || header?.contains(e.target)) return;
      close();
    }

    function handleKeyDown(e) {
      if (e.key === "Escape") close();
    }

    document.addEventListener("scroll", handleScroll, true);
    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("scroll", handleScroll, true);
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function updatePosition() {
    const rect = headerRef?.current?.getBoundingClientRect();
    if (!rect) return;
    const positionStyle =
      align === "end"
        ? {
            left: rect?.right + window.scrollX,
            transform: "translateX(-100%)",
          }
        : { left: rect?.left + window.scrollX - 20 };
    setDropdownPosition({
      top: rect?.bottom + window.scrollY + 5,
      ...positionStyle,
    });
    console.log(dropdownPosition);
  }
  return (
    <>
      {isOpen &&
        dropdownPosition &&
        createPortal(
          <div
            ref={dropdownRef}
            style={dropdownPosition}
            className={`z-99 absolute flex flex-col gap-4 bg-[#21181d] px-5 py-3 rounded-2xl text-offset font-content custom-scrollbar ${otherClassNames}`}
          >
            {children}
          </div>,
          document.body,
        )}
    </>
  );
}
