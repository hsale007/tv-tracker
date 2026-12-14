import { useRef, useState } from "react";
import TrailerModal from "./TrailerModal";
import { GoVideo } from "react-icons/go";
import Tooltip from "../../../../shared/Tooltip";

export default function TrailerButton({ trailer }) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  return (
    <>
      <button
        ref={buttonRef}
        className="hover:bg-button-secondary p-3 rounded-full text-content cursor-pointer flex-1 flex min-w-0 justify-center items-center"
        onClick={() => setIsOpen(true)}
        onMouseOver={() => setIsHovered(true)}
        onFocus={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onBlur={() => setIsHovered(false)}
      >
        <GoVideo className="shrink-0 size-7.5" />
      </button>
      <TrailerModal
        isOpen={isOpen}
        id={trailer.key}
        onClose={() => setIsOpen(false)}
      />
      {isHovered && <Tooltip label={"Play Trailer"} elem={buttonRef.current} />}
    </>
  );
}
