import { useId, useRef, useState } from "react";
import { FaEllipsis } from "react-icons/fa6";
import Dropdown from "./Dropdown";
import Tooltip from "./Tooltip";
import HistoryConfirmDialog from "../history/HistoryConfirmDialog";
import useUserAuth from "../../hooks/useUserAuth";

export default function MoreOptionsDropdown({
  options,
  iconSize = 28,
  requireAuth,
}) {
  const userAuth = useUserAuth();
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredElem, setHoveredElem] = useState(null);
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
        dropdownId={optionsId}
        headerRef={headerRef}
        align={"end"}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      >
        {options &&
          options.map((option) => {
            const Icon = option?.icon?.type;
            return (
              <div
                key={option.actionType}
                onMouseOver={(e) =>
                  setHoveredElem(
                    option.tooltip
                      ? {
                          elem: e.currentTarget,
                          tooltip: option.tooltip,
                        }
                      : null,
                  )
                }
                onMouseLeave={() => setHoveredElem(null)}
              >
                <button
                  disabled={
                    option.isDisabled ||
                    (requireAuth() && (userAuth.isPending || userAuth.isError))
                  }
                  className={`flex flex-start whitespace-nowrap cursor-pointer disabled:cursor-not-allowed `}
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
                  {hoveredElem && (
                    <Tooltip
                      elem={hoveredElem.elem}
                      label={hoveredElem.tooltip}
                    />
                  )}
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
    </>
  );
}
