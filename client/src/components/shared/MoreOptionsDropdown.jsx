import { useId, useRef, useState } from "react";
import { FaEllipsis } from "react-icons/fa6";
import Dropdown from "./Dropdown";
import Tooltip from "./Tooltip";
import HistoryConfirmDialog from "../history/HistoryConfirmDialog";

export default function MoreOptionsDropdown({
  options,
  iconSize = 28,
  requireAuth,
}) {
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [hovered, setHovered] = useState(null);
  const optionRef = useRef(null);
  const optionsId = useId();
  const headerRef = useRef(null);
  const variantClasses = {
    default: "hover:text-branding",
    danger: "hover:text-[#ef3340]",
  };

  return (
    <>
      <button
        ref={headerRef}
        className={`cursor-pointer group/button hover:bg-white/80 rounded-full p-2 transition-transform duration-300
             ${isOpen ? "rotate-90" : ""}`}
        aria-expanded={isOpen}
        aria-label="More options"
        aria-controls={optionsId}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <FaEllipsis
          size={iconSize}
          color="white"
          className="group-hover/button:fill-branding/80"
        />
      </button>
      <Dropdown
        headerRef={headerRef}
        align={"end"}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      >
        {options &&
          options.map((option) => {
            const Icon = option?.icon?.type;
            return (
              <div key={option.actionType}>
                <button
                  ref={
                    hovered?.actionType === option.actionType ? optionRef : null
                  }
                  className="flex flex-start cursor-pointer whitespace-nowrap"
                  onMouseOver={() =>
                    setHovered(
                      option.tooltip
                        ? {
                            actionType: option.actionType,
                            tooltip: option.tooltip,
                          }
                        : null,
                    )
                  }
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => {
                    if (requireAuth()) {
                      setIsOpen(false);
                      return;
                    }

                    if (option.requiresConfirmation) {
                      setPendingConfirmation(
                        option.getConfirmConfig({
                          onConfirm: option.handleClick,
                        }),
                      );
                    } else {
                      option.handleClick();
                      setIsOpen(false);
                    }
                  }}
                >
                  <p
                    className={`flex items-center gap-3 tracking-wide ${variantClasses[option.variant]}`}
                  >
                    {Icon && (
                      <span className="flex w-5 shrink-0 justify-center">
                        <Icon size={option.icon?.size} />
                      </span>
                    )}
                    <span>{option.actionText}</span>
                  </p>
                </button>
              </div>
            );
          })}
      </Dropdown>
      {pendingConfirmation && (
        <HistoryConfirmDialog
          title={pendingConfirmation.title}
          message={pendingConfirmation.message}
          closeModal={() => setPendingConfirmation(null)}
          action={pendingConfirmation.action}
          onConfirm={(dateInfo) => {
            pendingConfirmation.onConfirm(dateInfo);
            setIsOpen(false);
          }}
        />
      )}
      {hovered && <Tooltip label={hovered.tooltip} elem={optionRef.current} />}
    </>
  );
}
