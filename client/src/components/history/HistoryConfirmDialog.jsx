import { useRef, useState } from "react";
import { MdEditCalendar } from "react-icons/md";
import ConfirmDialogModal from "../shared/ConfirmDialogModal";

export default function HistoryConfirmDialog({
  closeModal,
  title,
  message,
  onConfirm,
  action,
  isOpen,
}) {
  console.log({
    closeModal,
    title,
    message,
    onConfirm,
    action,
    isOpen,
  });

  const [step, setStep] = useState(
    action !== "add" ? "confirm" : "date-options",
  );
  const [customDate, setCustomDate] = useState("");
  const datePicker = useRef(null);

  function handleFinalConfirmOnAdd({ dateOption }) {
    const confirmData = {};

    if (dateOption) {
      switch (dateOption) {
        case "now":
          confirmData.dateInfo = {
            dateOption: "now",
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          };
          break;
        case "release":
          confirmData.dateInfo = {
            dateOption: "release",
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          };
          break;
        case "custom":
          confirmData.dateInfo = {
            dateOption: "custom",
            watchedAt: new Date(customDate).toISOString(),
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          };
      }
    }
    onConfirm(confirmData);
    closeModal();
  }

  function createOptions() {
    if (step === "confirm") {
      return [
        { actionText: "Cancel", variant: "default", handleClick: closeModal },
        ...(action === "add"
          ? [
              {
                actionText: "Mark as watched",
                variant: "primary",
                handleClick: () => setStep("date-options"),
              },
            ]
          : [
              {
                actionText: "Remove from history",
                variant: "danger",
                handleClick: () => {
                  onConfirm();
                  closeModal();
                },
              },
            ]),
      ];
    }

    if (step === "date-options") {
      return [
        {
          actionText: "Just Now",
          variant: "default",
          handleClick: () => {
            handleFinalConfirmOnAdd({ dateOption: "now" });
            closeModal();
          },
        },
        {
          actionText: "On Release",
          variant: "default",
          handleClick: () => {
            handleFinalConfirmOnAdd({ dateOption: "release" });
            closeModal();
          },
        },
        {
          actionText: "Custom Date",
          variant: "default",
          handleClick: () => setStep("custom-date"),
        },
      ];
    }

    if (step === "custom-date") {
      return [
        {
          actionText: "Back",
          variant: "default",
          handleClick: () => setStep("date-options"),
        },
        {
          actionText: "Confirm",
          variant: "primary",
          handleClick: () => {
            handleFinalConfirmOnAdd({ dateOption: "custom" });
            closeModal();
          },
        },
      ];
    }
    return [];
  }

  return (
    <ConfirmDialogModal
      closeModal={closeModal}
      title={title}
      message={message}
      options={createOptions()}
      isOpen={isOpen}
    >
      {step === "custom-date" && (
        <>
          <div className="flex items-center justify-center gap-2">
            <button
              className="cursor-pointer"
              onClick={() => datePicker.current?.showPicker()}
            >
              <MdEditCalendar size={22} className="fill-muted" />
            </button>
            <input
              ref={datePicker}
              type="datetime-local"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              className="text-muted"
            />
          </div>
        </>
      )}
    </ConfirmDialogModal>
  );
}
