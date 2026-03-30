import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

export default function TrailerModal({ id, isOpen, onClose }) {
  const [shouldRender, setShouldRender] = useState(isOpen);

  useEffect(() => {
    if (isOpen) return setShouldRender(true);
    const timeout = setTimeout(() => setShouldRender(false), 500);

    return () => clearTimeout(timeout);
  }, [isOpen]);

  useEffect(() => {
    if (!shouldRender) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (!shouldRender) return null;

  return createPortal(
    <div
      onClick={onClose}
      className={`fixed inset-0 ${isOpen ? "opacity-100" : "opacity-0"} transition-opacity duration-500 ease-in-out backdrop-blur-sm top-0 left-0 w-full h-full flex justify-center items-center z-9999`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-[80vw] aspect-video bg-black relative transition-all duration-500 ${isOpen ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-5 scale-95"}`}
      >
        <iframe
          className="w-full h-full absolute top-0 left-0"
          src={`https://www.youtube.com/embed/${id}?autoplay=1`}
          allow="autoplay; encrypted-media"
          allowFullScreen
        />
      </div>
    </div>,
    document.body,
  );
}
