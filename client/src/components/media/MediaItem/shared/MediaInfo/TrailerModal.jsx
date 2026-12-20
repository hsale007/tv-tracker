import { useEffect } from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";

export default function TrailerModalComp({ id, isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return createPortal(
    <div
      onClick={onClose}
      className={`z-99 fixed px-10 inset-0 backdrop-blur-sm flex justify-center items-center 
        ${isOpen ? "opacity-100 visible pointer-events-auto" : "opacity-0 invisible pointer-events-none"} transition-opacity duration-500 ease-in-out `}
    >
      <div
        className={`flex gap-2 w-full max-w-7xl aspect-video bg-black relative transition-all duration-500
          ${isOpen ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-1/2 scale-95"}`}
      >
        {isOpen && (
          <>
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${id}?autoplay=1`}
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
            <button
              className="absolute -top-13 right-0 z-10 md:top-0 md:-right-13 cursor-pointer group/button"
              onClick={onClose}
              aria-label="Close Modal"
            >
              <MdClose
                size={42}
                className="fill-white group-hover/button:fill-primary"
              />
            </button>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
