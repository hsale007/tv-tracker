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
  const userAuth = useUserAuth();
  const buttonRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  return (
    <>
      <button
        disabled={disabled || userAuth.isPending || userAuth.isError}
        ref={buttonRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-disabled={disabled || mutatePending}
        className={`hover:bg-surface p-3 rounded-full disabled:cursor-not-allowed ${mutatePending ? "cursor-not-allowed" : "cursor-pointer"} w-full flex-1 flex justify-center items-center`}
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
