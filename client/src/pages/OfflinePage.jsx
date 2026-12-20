import { MdOutlineWifiOff } from "react-icons/md";
import LoadingSpinner from "../components/LoadingSpinner";

export default function OfflinePage() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center gap-3">
      <div className="rounded-full bg-surface p-3">
        <MdOutlineWifiOff size={38} className="text-secondary" />
      </div>
      <div className="flex flex-col gap-1.5 items-center justify-center">
        <h2 className="text-content text-lg sm:text-xl">You're offline</h2>
        <p className="text-muted text-md sm:text:lg">
          Check your internet connection. We'll try again when you're back
          online.
        </p>
        <p className="text-muted text-md sm:text:lg flex gap-2 items-center">
          <span>
            <LoadingSpinner size={`size-5`} />
          </span>
          Waiting for connection
        </p>
      </div>
    </div>
  );
}
