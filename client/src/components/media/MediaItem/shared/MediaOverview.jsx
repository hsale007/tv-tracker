export default function MediaOverview({ overview }) {
  if (!overview) return null;

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-content border-b-2 border-b-primary font-heading text-lg font-bold max-w-max tracking-wider">
        Overview
      </h3>
      <p className="text-content font-content text-md">{overview}</p>
    </div>
  );
}
