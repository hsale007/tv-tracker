import { createPortal } from "react-dom";
import ConfirmDialogModalButton from "./ConfirmDialogModalButton";
import { MdClose } from "react-icons/md";
import { useEffect, useRef } from "react";

export default function ConfirmDialogModal({
  closeModal,
  title,
  message,
  options,
  children,
  isOpen,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    console.log({ isOpen, dialog, open: dialog?.open });
    if (isOpen && !dialog.open) {
      dialog.showModal();
      dialog.querySelector("[data-initial-focus]")?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return createPortal(
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        closeModal();
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target !== e.currentTarget) return;

        const rect = e.currentTarget.getBoundingClientRect();

        const isOutside =
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom;

        if (isOutside) closeModal();
      }}
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-message"
      className="fixed inset-0 m-auto open:flex flex-col gap-8 w-[calc(100%-3rem)] max-w-lg rounded-2xl py-7 px-6 bg-overlay border-2 border-overlay-border backdrop:backdrop-blur-xs"
    >
      <div
        className="absolute top-2 right-2 text-muted hover:text-overlay-btn-danger-hover cursor-pointer transition-colors"
        onClick={closeModal}
      >
        <MdClose className="size-5" />
      </div>

      <div className="flex flex-col gap-0.5">
        <h2
          id="confirm-dialog-title"
          className="font-bold text-overlay-content text-base md:text-lg tracking-wide font-heading"
        >
          {title}
        </h2>
        <p
          className="text-overlay-secondary font-content text-sm md:text-base"
          id="confirm-dialog-message"
        >
          {message}
        </p>
      </div>
      <div className="flex gap-2 ml-auto">
        {children}
        {options.map((option, index) => (
          <ConfirmDialogModalButton
            key={option.actionText}
            actionText={option.actionText}
            handleClick={option.handleClick}
            variant={option.variant}
            autoFocus={index === 0}
          />
        ))}
      </div>
    </dialog>,
    document.body,
  );
}
