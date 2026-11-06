import { createPortal } from "react-dom";

export default function ConfirmDialogModal({ closeModal }) {
  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
      className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-999 p-4"
    >
      <div
        onClick={() => {}}
        className="w-full max-w-md rounded-2xl bg-[#151014] border border-[#2d2426] p-6"
      >
        <p>test</p>
      </div>
    </div>,
    document.body,
  );
}
