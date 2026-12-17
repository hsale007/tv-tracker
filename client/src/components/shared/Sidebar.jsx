import { useEffect } from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";

export default function Sidebar({
  isOpen,
  onClose,
  side = "right",
  displayTitle,
  ariaLabel,
  stickyContent,
  children,
}) {
  useEffect(() => {
    if (!isOpen) return;

    document.body.style.overflow = "hidden";

    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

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
        className={`absolute inset-0 bg-black/20 backdrop-blur-xs transition duration-300 ${isOpen ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        className={`${finalSide} ${position} flex flex-col absolute top-0 bottom-0 w-full max-w-[80vw] sm:max-w-md bg-surface transform transition-transform shadow-2xl duration-300 ease-out rounded-2xl`}
      >
        <div className="flex items-center justify-between py-4 px-4 shrink-0">
          <h2 className="text-lg sm:text-xl font-semibold text-overlay-content tracking-widest">
            {displayTitle}
          </h2>
          <button
            className="cursor-pointer"
            onClick={onClose}
            aria-label="Close Sidebar"
          >
            <MdClose className="text-overlay-content size-5 md:size-6 hover:text-btn-danger" />
          </button>
        </div>
        <div className="shrink-0 py-2 px-4 ">{stickyContent}</div>
        <div className="min-h-0 flex-1 overflow-y-auto py-2 px-4 custom-scrollbar">
          {children}
        </div>
      </aside>
    </div>,
    document.body,
  );
}
