import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function Dropdown({
  headerRef,
  dropdownTrigger,
  otherClassNames,
  align,
  children,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const rect = headerRef?.current?.getBoundingClientRect();
  useEffect(() => {
    if (isOpen) return;

    document.addEventListener("scroll", close, true);

    return () => document.removeEventListener("scroll", close, true);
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
          <div>
            <div
              style={{
                top: rect?.bottom + window.scrollY + 5,
                ...positionStyle,
              }}
              className={`z-99 absolute flex flex-col gap-4 bg-[#21181d] px-5 py-3 rounded-2xl text-offset font-content custom-scrollbar ${otherClassNames}`}
            >
              {children({ close })}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
