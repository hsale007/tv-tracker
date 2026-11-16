import { useId, useRef, useState } from "react";
import { FaEllipsis } from "react-icons/fa6";
import Dropdown from "./Dropdown";
import ConfirmDialogModal from "./ConfirmDialogModal";

export default function MoreOptions({ options }) {
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const optionsId = useId();
  const headerRef = useRef(null);
  return (
    <Dropdown
      headerRef={headerRef}
      align={"end"}
      dropdownTrigger={({ isOpen, toggle, close }) => (
        <div>
          <button
            ref={headerRef}
            className={`cursor-pointer group/button hover:bg-white/80 rounded-full absolute top-1 right-2 transition-transform duration-300 ${isOpen ? "rotate-90" : ""}`}
            aria-expanded={isOpen}
            aria-label="More options"
            aria-controls={optionsId}
            onClick={toggle}
          >
            <FaEllipsis
              size={28}
              color="white"
              className="group-hover/button:fill-branding/80"
            />
          </button>
        </div>
      )}
    >
      {({ close }) => (
        <>
          {options.map((option) => (
            <div key={option.actionType}>
              <button
                className="flex flex-start cursor-pointer whitespace-nowrap"
                onClick={() => {
                  if (option.confirmation)
                    setPendingConfirmation(option.confirmation);
                  else {
                    option.handleClick();
                    close();
                  }
                }}
              >
                {option.actionText}
              </button>
            </div>
          ))}
          {pendingConfirmation && (
            <ConfirmDialogModal
              title={pendingConfirmation.title}
              message={pendingConfirmation.message}
              closeModal={() => {
                // console.log("in here");
                setPendingConfirmation(null);
              }}
              action={pendingConfirmation.action}
              onConfirm={(dateInfo) => {
                pendingConfirmation.onConfirm(dateInfo);
                close();
              }}
            />
          )}
        </>
      )}
    </Dropdown>
  );
}
