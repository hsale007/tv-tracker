import { createPortal } from "react-dom";

export default function Sidebar({ side = "right" }) {
  const position =
    side === "right" ? "right-0 translate-x-full" : "left-0 -translate-x-full";
  const openPosition = "translate-x-0";
  return createPortal(
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/50  transition-opacity duration-300"></div>
      <aside
        role="dialog"
        aria-moda="true"
        aria-label=""
        className={`fixed top-0 bottom-0 w-full max-w-md bg-[#2c2224] shadow-xl transform transition-transform duration-300 ease-out right-0 rounded-2xl`}
      >
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="text-lg font-semibold font-heading text-offset">
            MY TITLE
          </h2>
          <button aria-label="Close sidebar">CLOSE</button>
        </div>
      </aside>
    </div>,
    document.body,
  );
}
