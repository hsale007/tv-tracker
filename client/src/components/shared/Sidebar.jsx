import { useEffect } from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";

export default function Sidebar({
  isOpen,
  onClose,
  side = "right",
  title,
  children,
}) {
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
  }, [isOpen]);

  const finalSide = side === "right" ? "right-0" : "left-0";
  const position = isOpen
    ? "translate-x-0"
    : side === "right"
      ? "translate-x-full"
      : "-translate-x-full";
  return createPortal(
    <div
      className={`fixed inset-0 z-50 ${isOpen ? "pointer-events-auto" : "pointer-events-none"}`}
    >
      <div
        className={`absolute inset-0 bg-black/50  transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`${finalSide} ${position} absolute top-0 bottom-0 w-full max-w-md bg-[#2c2224] transform transition-transform shadow-xl duration-300 ease-out rounded-2xl`}
      >
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="text-lg font-semibold font-heading text-offset">
            {title} History
          </h2>
          <button
            className="cursor-pointer"
            onClick={onClose}
            aria-label="Close Sidebar"
          >
            <MdClose
              size={28}
              className="fill-[#ef3340] hover:opacity-70 group-hover/button:fill-primary"
            />
          </button>
        </div>
        <div>{children}</div>
      </aside>
    </div>,
    document.body,
  );
}
