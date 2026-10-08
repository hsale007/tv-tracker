import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";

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
      className={`fixed px-10 inset-0 ${isOpen ? "opacity-100" : "opacity-0"} transition-opacity duration-500 ease-in-out backdrop-blur-sm flex justify-center items-center`}
    >
      <div
        onClick={() => console.log("hello")}
        className={` flex gap-2 w-full max-w-7xl aspect-video bg-black relative transition-all duration-500 ${isOpen ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-50 scale-95"}`}
      >
        <iframe
          className="w-full h-full inset-0"
          src={`https://www.youtube.com/embed/${id}?autoplay=1`}
          allow="autoplay; encrypted-media"
          allowFullScreen
        />
        <MdClose
          size={28}
          color="red"
          className="absolute -top-10 right-0 z-10"
        />
      </div>
    </div>,
    document.body,
  );
}
