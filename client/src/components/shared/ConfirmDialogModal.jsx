import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MdEditCalendar } from "react-icons/md";

export default function ConfirmDialogModal({
  closeModal,
  title,
  message,
  onConfirm,
  action,
}) {
  const [step, setStep] = useState(
    title && message ? "confirm" : "date-options",
  );
  const [customDate, setCustomDate] = useState("");
  const datePicker = useRef(null);

  // console.log({
  //   closeModal,
  //   title,
  //   message,
  //   onConfirm,
  //   action,
  // });

  function handleConfirm({ dateOption }) {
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
  }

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
          {step === "confirm" && (
            <>
              <button
                className="bg-[#242024]/60 font-content text-offset py-3 px-5 rounded-full text-sm cursor-pointer hover:bg-[#242024]"
                onClick={closeModal}
              >
                Cancel
              </button>
              <button
                className={`${
                  action === "add"
                    ? "bg-[#30171f] border-2 border-branding text-[#ff8da5] hover:bg-[#421c26] hover:text-[#ffd5df]"
                    : "bg-[#2a0d10] border-2 border-[#ef3340] text-[#ff6b75] hover:bg-[#3a1015] hover:text-[#ff9aa1]"
                } font-content  py-3 px-5 rounded-full text-sm cursor-pointer 
              `}
                onClick={() => {
                  if (action === "add") setStep("date-options");
                  else {
                    closeModal();
                    onConfirm();
                  }
                }}
              >
                {action === "add" ? "Mark as watched" : "Remove from history"}
              </button>
            </>
          )}

          {step === "date-options" && (
            <>
              <button
                className="bg-[#242024]/60 font-content text-offset py-3 px-5 rounded-full text-sm cursor-pointer hover:bg-[#242024]"
                onClick={() => {
                  handleConfirm({ dateOption: "now" });
                  closeModal();
                }}
              >
                Just Now
              </button>
              <button
                className="bg-[#242024]/60 font-content text-offset py-3 px-5 rounded-full text-sm cursor-pointer hover:bg-[#242024]"
                onClick={() => {
                  handleConfirm({ dateOption: "release" });
                  closeModal();
                }}
              >
                On Release
              </button>
              <button
                className="bg-[#242024]/60 font-content text-offset py-3 px-5 rounded-full text-sm cursor-pointer hover:bg-[#242024]"
                onClick={() => setStep("custom-date")}
              >
                Custom Date
              </button>
            </>
          )}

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

              <button
                className="bg-[#242024]/60 font-content text-offset py-3 px-5 rounded-full text-sm cursor-pointer hover:bg-[#242024]"
                aria-label="Choose date and time"
                onClick={() => setStep("date-options")}
              >
                Back
              </button>
              <button
                className="bg-[#30171f] border-2 border-branding font-content text-[#ff8da5] py-3 px-5 rounded-full text-sm cursor-pointer 
              hover:bg-[#421c26] hover:text-[#ffd5df]"
                onClick={() => {
                  handleConfirm({ dateOption: "custom" });
                  closeModal();
                }}
              >
                Confirm
              </button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
