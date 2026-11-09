import { useRef } from "react";
import Tooltip from "../../shared/Tooltip";
import { useState } from "react";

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
        ref={buttonRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-disabled={disabled || mutatePending}
        className={`hover:bg-white/20 py-1 rounded-2xl ${mutatePending || disabled ? "cursor-not-allowed" : "cursor-pointer"} w-full flex-1 flex justify-center items-center`}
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
