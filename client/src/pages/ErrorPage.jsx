import { Link, useRouteError } from "react-router";

export default function ErrorPage() {
  const error = useRouteError();
  console.log(error);
  return (
    <div className="min-h-screen flex flex-col gap-4 tracking-widest text-content font-content justify-center items-center bg-background dark">
      <h1 className="text-2xl font-heading font-bold">Error: Nothing Here</h1>
      <p className="text-md">You are not supposed to be here...</p>
      <p className="underline text-primary">
        <Link to={"/"}>Please go back</Link>
      </p>
    </div>
  );
}
