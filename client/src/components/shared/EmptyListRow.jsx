export default function EmptyListRow({ isCollapsed, children }) {
  return (
    <div
      className={`ease-in-out transition-all duration-500 mt-2 max-w-list-rows px-2 ${isCollapsed ? "opacity-0 max-h-0 overflow-hidden" : "max-h-1000px opacity-100"}`}
    >
      <div className="bg-gray-950/30 h-[250px] mt-1 rounded-xl w-full">
        {children}
      </div>
    </div>
  );
}
