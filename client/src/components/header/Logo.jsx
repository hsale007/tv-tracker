import { PiFilmReel, PiTelevisionBold } from "react-icons/pi";
import { Link } from "react-router";

export default function Logo() {
  return (
    <Link to={"/"}>
      <div className="logo-section flex gap-3 items-center h-full">
        <PiTelevisionBold className="text-content size-6 sm:size-8" />
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-branding font-branding">
          Tracker
        </h1>
        <PiFilmReel className="text-content size-6 sm:size-8" />
      </div>
    </Link>
  );
}
