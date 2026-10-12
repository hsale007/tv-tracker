export default function SearchBarBlock({ children }) {
  return (
    <div
      className="flex flex-col max-w-xl w-full mx-auto gap-0.5 px-4 rounded-2xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.6),0_4px_12px_-2px_rgba(0,0,0,0.4)]
 bg-background"
    >
      {children}
    </div>
  );
}
