import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";

export default function Dropdown({
  headerRef,
  dropdownTrigger,
  otherClassNames,
  align,
  children,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const rect = headerRef?.current?.getBoundingClientRect();
  useEffect(() => {
    if (isOpen) return;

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

  const positionStyle =
    align === "end"
      ? { left: rect?.right + window.scrollX, transform: "translateX(-100%)" }
      : { left: rect?.left + window.scrollX - 20 };

  function toggle() {
    setIsOpen((prevIsOpen) => !prevIsOpen);
  }
  function close() {
    setIsOpen(false);
  }
  return (
    <>
      {dropdownTrigger({ isOpen, toggle })}
      {isOpen &&
        rect &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{
              top: rect?.bottom + window.scrollY + 5,
              ...positionStyle,
            }}
            className={`z-99 absolute flex flex-col gap-4 bg-[#21181d] px-5 py-3 rounded-2xl text-offset font-content custom-scrollbar ${otherClassNames}`}
          >
            {children({ close })}
          </div>,
          document.body,
        )}
    </>
  );
}
