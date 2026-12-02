import { createPortal } from "react-dom";
import ConfirmDialogModalButton from "./ConfirmDialogModalButton";

export default function ConfirmDialogModal({
  closeModal,
  title,
  message,
  options,
  children,
}) {
  console.log(options);
  return createPortal(
    <div
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) closeModal();
      }}
      className="fixed inset-0 flex items-center justify-center backdrop-blur-xs z-9999 p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
        className="flex flex-col gap-8 w-full max-w-lg rounded-2xl bg-[#151014] border-2 border-[#302329] py-7 px-6 "
      >
        <div className="flex flex-col gap-0.5">
          <h2
            id="confirm-dialog-title"
            className="font-bold text-offset text-lg tracking-wide font-heading"
          >
            {title}
          </h2>
          <p
            className="text-[#8f8386] font-content text-[.98rem]"
            id="confirm-dialog-message"
          >
            {message}
          </p>
        </div>
        <div className="flex gap-2 ml-auto">
          {children}
          {options.map((option) => (
            <ConfirmDialogModalButton
              key={option.actionText}
              actionText={option.actionText}
              handleClick={option.handleClick}
              variant={option.variant}
            />
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
