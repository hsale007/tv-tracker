export default function MediaAttribution({ director, creator, type }) {
  let label, person;
  if (director) {
    label = "Directed By:";
    person = director;
  } else if (creator) {
    label = "Created By:";
    person = creator;
  }

  if (!label) return null;

  return (
    <div className="flex gap-2 flex-wrap">
      <h3 className="text-primary font-heading text-lg font-bold">{label}</h3>
      <p className="text-content font-heading text-lg font-semibold">
        {person}
      </p>
    </div>
  );
}
