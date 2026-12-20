export default function MediaAttribution({ director, creator }) {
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
      <h3 className="text-content text-md lg:text-lg font-semibold border-b-2 border-primary">
        {label}
      </h3>
      <p className="text-secondary text-md lg:text-lg font-medium mt-auto">
        {person}
      </p>
    </div>
  );
}
