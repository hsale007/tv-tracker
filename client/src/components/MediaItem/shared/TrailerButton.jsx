import { useState } from "react";
import TrailerModal from "./TrailerModal";
import { GoVideo } from "react-icons/go";

export default function TrailerButton({ trailer }) {
  const [isOpen, setIsOpen] = useState(false);
  console.log(trailer);
  return (
    <>
      <button
        className="text-content cursor-pointer hover:text-primary"
        onClick={() => setIsOpen(true)}
        title="Play Trailer"
      >
        <GoVideo size={32} />
      </button>
      <TrailerModal
        isOpen={isOpen}
        id={trailer.key}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
