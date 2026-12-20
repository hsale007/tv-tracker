export default function MediaHeader({ title, releaseDate }) {
  return (
    <h2 className="font-bold text-content text-2xl md:text-3xl  tracking-wider">
      {title}{" "}
      {`${releaseDate ? `(${new Date(releaseDate).getFullYear()})` : ""}`}
    </h2>
  );
}
