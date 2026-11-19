import { useState } from "react";
import TrailerModal from "./TrailerModal";
import { GoVideo } from "react-icons/go";

export default function TrailerButton({ trailer }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button
        className="hover:bg-white/20 p-3 rounded-full text-content cursor-pointer flex-1 flex justify-center items-center"
        onClick={() => setIsOpen(true)}
        title={`Play ${trailer.type || "Trailer"}`}
      >
        <GoVideo size={36} />
      </button>
      <TrailerModal
        isOpen={isOpen}
        id={trailer.key}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
