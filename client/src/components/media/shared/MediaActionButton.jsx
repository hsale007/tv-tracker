import { useRef } from "react";
import Tooltip from "../../shared/Tooltip";
import { useState } from "react";
import useUserAuth from "../../../hooks/useUserAuth";

export default function MediaActionButton({
  mutatePending,
  onClickFunc,
  children,
  disabled = false,
  toolTip,
}) {
  const buttonRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  return (
    <>
      <button
        disabled={disabled}
        ref={buttonRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-disabled={disabled || mutatePending}
        className={`hover:bg-button-secondary w-full max-w-12 aspect-square justify-self-center flex items-center justify-center cursor-pointer rounded-full disabled:cursor-not-allowed`}
        onClick={() => {
          if (!disabled && !mutatePending) onClickFunc();
        }}
      >
        {children}
      </button>
      {isHovered && toolTip && (
        <Tooltip elem={buttonRef.current} label={toolTip} />
      )}
    </>
  );
}
