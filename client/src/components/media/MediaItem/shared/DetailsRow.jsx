export default function DetailsRow({ title, children }) {
  return (
    <div className="flex flex-col">
      <div className="flex gap-4 items-center">
        <h3 className="text-content font-heading text-lg font-bold">{title}</h3>
      </div>
      <div className="text-muted flex flex-col font-content text-lg font-semibold">
        {children}
      </div>
    </div>
  );
}
