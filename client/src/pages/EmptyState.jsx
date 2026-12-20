import { Link } from "react-router";

export default function EmptyState({ message = "No media found" }) {
  return (
    <div className="mt-20 dark bg-background flex flex-col gap-3 items-center justify-center">
      <p className="text-content text-3xl tracking-wider">{message}</p>
      <p className="underline text-primary">
        <Link to={"/"}>Go Home</Link>
      </p>
    </div>
  );
}
