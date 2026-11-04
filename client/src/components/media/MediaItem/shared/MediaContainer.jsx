export default function MediaContainer({ children }) {
  return (
    <div className="grid grid-rows-[auto_auto] md:grid-cols-[auto_1fr] xl:grid-cols-[auto_1fr_1fr] gap-8 xl:gap-13">
      {children}
    </div>
  );
}
