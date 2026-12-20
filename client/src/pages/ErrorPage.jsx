import { Link } from "react-router";
import { MdErrorOutline } from "react-icons/md";
import { IoReload } from "react-icons/io5";
import LoadingSpinner from "../components/LoadingSpinner";

export default function ErrorPage({
  message = "Error: Nothing Here",
  onRetry = null,
  isRetrying,
}) {
  return (
    <div className="my-auto flex flex-col gap-4 tracking-widest text-content font-content justify-center items-center bg-background">
      {onRetry && <MdErrorOutline size={32} />}
      <h1 className="text-2xl font-heading font-bold">{message}</h1>
      {!onRetry ? (
        <>
          <p className="text-md">You are not supposed to be here...</p>
          <p className="underline text-primary">
            <Link to={"/"}>Please go back</Link>
          </p>
        </>
      ) : (
        <>
          <p className="text-md">Please try again in a moment.</p>
          <button
            className="bg-button-secondary hover:opacity-70 p-3 rounded-2xl text-content flex items-center gap-2.5 cursor-pointer font-bold"
            onClick={onRetry}
          >
            <span>
              {isRetrying ? (
                <LoadingSpinner size={`size-4`} />
              ) : (
                <IoReload size={20} />
              )}
            </span>{" "}
            {isRetrying ? "Retrying..." : "Try again"}
          </button>
        </>
      )}
    </div>
  );
}
