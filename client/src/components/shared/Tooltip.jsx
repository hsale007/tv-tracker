export default function Tooltip({ label }) {
  return (
    <span
      className="z-100 block invisible absolute whitespace-nowrap text-content px-3 py-1 font-content text-sm group-hover/tooltip:visible 
    top-[calc(100%-2px)] bg-black/75 rounded-lg transition-all duration-75"
    >
      {label}
    </span>
  );
}
