import { useId, useRef, useState } from "react";
import { FaEllipsis } from "react-icons/fa6";
import Dropdown from "./Dropdown";
import ConfirmDialogModal from "./ConfirmDialogModal";

export default function MoreOptionsDropdown({ options }) {
  console.log("in dropdown");
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const optionsId = useId();
  const headerRef = useRef(null);
  console.log(pendingConfirmation);
  return (
    <>
      <div>
        <button
          ref={headerRef}
          className={`cursor-pointer group/button hover:bg-white/80 rounded-full absolute top-1 right-2 transition-transform duration-300
             ${isOpen ? "rotate-90" : ""}`}
          aria-expanded={isOpen}
          aria-label="More options"
          aria-controls={optionsId}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <FaEllipsis
            size={28}
            color="white"
            className="group-hover/button:fill-branding/80"
          />
        </button>
      </div>
      <Dropdown
        headerRef={headerRef}
        align={"end"}
        isOpen={isOpen}
        close={() => setIsOpen(false)}
      >
        {options.map((option) => (
          <div key={option.actionType}>
            <button
              className="flex flex-start cursor-pointer whitespace-nowrap"
              onClick={() => {
                if (option.confirmation) {
                  console.log("in here");
                  setPendingConfirmation(option.confirmation);
                } else {
                  option.handleClick();
                  setIsOpen(false);
                }
              }}
            >
              {option.actionText}
            </button>
          </div>
        ))}
      </Dropdown>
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
            console.log("in pending confirmaiton");
            setIsOpen(false);
          }}
        />
      )}
    </>
  );
}
